/// Alliance Protocol — onchain player organization.
///
/// An Alliance is a shared object representing a player group.
/// It tracks membership, roles, a SUI treasury,
/// and configurable entry requirements.
module alliance_protocol::alliance;

use sui::balance::{Self, Balance};
use sui::clock::Clock;
use sui::coin::{Self, Coin};
use sui::event;
use sui::table::{Self, Table};
use std::string::String;
use world::character::Character;

// === Errors ===
#[error(code = 0)]
const ENotMember: vector<u8> = b"Address is not an Alliance member";
#[error(code = 1)]
const EAlreadyMember: vector<u8> = b"Address is already an Alliance member";
#[error(code = 2)]
const ENotAuthorized: vector<u8> = b"Not authorized (owner or officer required)";
#[error(code = 3)]
const EInviteOnly: vector<u8> = b"Alliance is invite-only";
#[error(code = 4)]
const EInsufficientFunds: vector<u8> = b"Insufficient treasury balance";
#[error(code = 5)]
const ECannotKickOwner: vector<u8> = b"Cannot kick the Alliance owner";
#[error(code = 6)]
const ERequirementNotMet: vector<u8> = b"Character does not meet entry requirements";

// === Roles ===
const ROLE_MEMBER: u8 = 0;
const ROLE_OFFICER: u8 = 1;
const ROLE_OWNER: u8 = 2;

// === Structs ===

public struct Alliance has key {
    id: UID,
    name: String,
    invite_only: bool,
    member_count: u64,
    members: Table<address, MemberInfo>,
    treasury: Balance<sui::sui::SUI>,
    created_at: u64,
    entry_requirements: EntryRequirements,
}

public struct MemberInfo has store, drop {
    role: u8,
    joined_at: u64,
    invited_by: address,
}

/// Configurable requirements for joining an Alliance.
/// Fields are Option — None means "no requirement" (skip check).
public struct EntryRequirements has store, copy, drop {
    required_tribe_id: Option<u32>,
    min_memories: Option<u64>,
    required_crown: Option<String>,
}

/// Owned by Alliance creator. Required for admin actions.
public struct AllianceOwnerCap has key, store {
    id: UID,
    alliance_id: ID,
}

// === Events ===

public struct AllianceCreatedEvent has copy, drop {
    alliance_id: ID,
    name: String,
    owner: address,
}

public struct MemberJoinedEvent has copy, drop {
    alliance_id: ID,
    member: address,
    role: u8,
}

public struct MemberKickedEvent has copy, drop {
    alliance_id: ID,
    member: address,
}

// === Create ===

public fun create_alliance(
    name: String,
    invite_only: bool,
    clock: &Clock,
    ctx: &mut TxContext,
): AllianceOwnerCap {
    let sender = ctx.sender();
    let mut alliance = Alliance {
        id: object::new(ctx),
        name,
        invite_only,
        member_count: 1,
        members: table::new(ctx),
        treasury: balance::zero(),
        created_at: clock.timestamp_ms(),
        entry_requirements: EntryRequirements {
            required_tribe_id: option::none(),
            min_memories: option::none(),
            required_crown: option::none(),
        },
    };

    // Owner is the first member
    alliance.members.add(sender, MemberInfo {
        role: ROLE_OWNER,
        joined_at: clock.timestamp_ms(),
        invited_by: sender,
    });

    let cap = AllianceOwnerCap {
        id: object::new(ctx),
        alliance_id: object::id(&alliance),
    };

    event::emit(AllianceCreatedEvent {
        alliance_id: object::id(&alliance),
        name: alliance.name,
        owner: sender,
    });

    transfer::share_object(alliance);
    cap
}

// === Membership — Owner/Officer actions ===

public fun invite_member(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    member: address,
    clock: &Clock,
    ctx: &TxContext,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(!alliance.members.contains(member), EAlreadyMember);

    alliance.members.add(member, MemberInfo {
        role: ROLE_MEMBER,
        joined_at: clock.timestamp_ms(),
        invited_by: ctx.sender(),
    });
    alliance.member_count = alliance.member_count + 1;

    event::emit(MemberJoinedEvent {
        alliance_id: object::id(alliance),
        member,
        role: ROLE_MEMBER,
    });
}

public fun kick_member(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    member: address,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(alliance.members.contains(member), ENotMember);

    let info = alliance.members.borrow(member);
    assert!(info.role != ROLE_OWNER, ECannotKickOwner);

    alliance.members.remove(member);
    alliance.member_count = alliance.member_count - 1;

    event::emit(MemberKickedEvent {
        alliance_id: object::id(alliance),
        member,
    });
}

public fun promote_to_officer(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    member: address,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(alliance.members.contains(member), ENotMember);

    let info = alliance.members.borrow_mut(member);
    info.role = ROLE_OFFICER;
}

// === Membership — Self-service ===

/// Join a public Alliance. Checks EntryRequirements if configured.
public fun join_alliance(
    alliance: &mut Alliance,
    character: &Character,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(!alliance.invite_only, EInviteOnly);
    let sender = ctx.sender();
    assert!(!alliance.members.contains(sender), EAlreadyMember);

    check_entry_requirements(&alliance.entry_requirements, character);

    alliance.members.add(sender, MemberInfo {
        role: ROLE_MEMBER,
        joined_at: clock.timestamp_ms(),
        invited_by: sender,
    });
    alliance.member_count = alliance.member_count + 1;

    event::emit(MemberJoinedEvent {
        alliance_id: object::id(alliance),
        member: sender,
        role: ROLE_MEMBER,
    });
}

public fun leave_alliance(
    alliance: &mut Alliance,
    ctx: &TxContext,
) {
    let sender = ctx.sender();
    assert!(alliance.members.contains(sender), ENotMember);

    let info = alliance.members.borrow(sender);
    assert!(info.role != ROLE_OWNER, ECannotKickOwner);

    alliance.members.remove(sender);
    alliance.member_count = alliance.member_count - 1;
}

// === Entry Requirements ===

public fun set_entry_requirements(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    required_tribe_id: Option<u32>,
    min_memories: Option<u64>,
    required_crown: Option<String>,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    alliance.entry_requirements = EntryRequirements {
        required_tribe_id,
        min_memories,
        required_crown,
    };
}

/// Internal: check that character meets entry requirements.
fun check_entry_requirements(
    requirements: &EntryRequirements,
    character: &Character,
) {
    // Tribe check
    if (requirements.required_tribe_id.is_some()) {
        let required = *requirements.required_tribe_id.borrow();
        assert!(character.tribe() == required, ERequirementNotMet);
    };
}

// === Treasury ===

public fun deposit(
    alliance: &mut Alliance,
    payment: Coin<sui::sui::SUI>,
) {
    alliance.treasury.join(payment.into_balance());
}

public fun withdraw(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    amount: u64,
    ctx: &mut TxContext,
): Coin<sui::sui::SUI> {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(alliance.treasury.value() >= amount, EInsufficientFunds);

    coin::from_balance(alliance.treasury.split(amount), ctx)
}

public(package) fun deposit_balance(
    alliance: &mut Alliance,
    payment: Balance<sui::sui::SUI>,
) {
    alliance.treasury.join(payment);
}

// === View ===

public fun is_member(alliance: &Alliance, addr: address): bool {
    alliance.members.contains(addr)
}

public fun member_role(alliance: &Alliance, addr: address): u8 {
    alliance.members.borrow(addr).role
}

public fun member_count(alliance: &Alliance): u64 {
    alliance.member_count
}

public fun treasury_balance(alliance: &Alliance): u64 {
    alliance.treasury.value()
}

public fun name(alliance: &Alliance): String {
    alliance.name
}

public fun invite_only(alliance: &Alliance): bool {
    alliance.invite_only
}

public fun entry_requirements(alliance: &Alliance): &EntryRequirements {
    &alliance.entry_requirements
}

public fun alliance_uid(alliance: &Alliance): &UID {
    &alliance.id
}

public fun alliance_id(cap: &AllianceOwnerCap): ID {
    cap.alliance_id
}
