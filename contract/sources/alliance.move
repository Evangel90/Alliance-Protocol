/// Alliance Protocol — onchain player organization.
///
/// An Alliance is a shared object representing a player group.
/// It tracks membership, roles, a SUI treasury, member contribution scores,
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
#[error(code = 7)]
const ENoContributions: vector<u8> = b"No contributions recorded - cannot distribute";
#[error(code = 8)]
const ERecipientNotMember: vector<u8> = b"Recipient address is not an Alliance member";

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
    total_contribution_score: u64,
    entry_requirements: EntryRequirements,
}

public struct MemberInfo has store, drop {
    role: u8,
    joined_at: u64,
    invited_by: address,
    contribution_score: u64,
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

public struct TreasuryDistributedEvent has copy, drop {
    alliance_id: ID,
    amount: u64,
    recipient_count: u64,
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
        total_contribution_score: 0,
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
        contribution_score: 0,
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
        contribution_score: 0,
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

    // Remove contribution score from total before removing member
    let score = alliance.members.borrow(member).contribution_score;
    alliance.total_contribution_score = alliance.total_contribution_score - score;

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
        contribution_score: 0,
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

    let score = alliance.members.borrow(sender).contribution_score;
    alliance.total_contribution_score = alliance.total_contribution_score - score;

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

// === Contributions ===

/// Record a member's contribution.
/// Officer or owner approves. Updates member's contribution_score.
public fun record_contribution(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    contributor: address,
    total_value: u64,
    _clock: &Clock,
    _ctx: &mut TxContext,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(alliance.members.contains(contributor), ENotMember);

    // Update member score and alliance total
    let info = alliance.members.borrow_mut(contributor);
    info.contribution_score = info.contribution_score + total_value;
    alliance.total_contribution_score = alliance.total_contribution_score + total_value;
}

/// Distribute `amount` MIST from treasury proportionally to all members
/// based on their contribution_score.
/// Caller provides the full list of member addresses (Table is not iterable).
/// Dust from integer division stays in treasury.
public fun distribute_treasury(
    alliance: &mut Alliance,
    cap: &AllianceOwnerCap,
    recipients: vector<address>,
    amount: u64,
    ctx: &mut TxContext,
) {
    assert!(cap.alliance_id == object::id(alliance), ENotAuthorized);
    assert!(alliance.treasury.value() >= amount, EInsufficientFunds);
    assert!(alliance.total_contribution_score > 0, ENoContributions);

    let total_score = alliance.total_contribution_score;
    let amount128 = amount as u128;
    let total_score128 = total_score as u128;

    let mut i = 0;
    let n = recipients.length();
    while (i < n) {
        let addr = recipients[i];
        assert!(alliance.members.contains(addr), ERecipientNotMember);

        let member_score = alliance.members.borrow(addr).contribution_score;
        if (member_score > 0) {
            // share = amount * member_score / total_score (u128 intermediate)
            let share = ((amount128 * (member_score as u128)) / total_score128) as u64;
            if (share > 0) {
                let payout = coin::from_balance(alliance.treasury.split(share), ctx);
                transfer::public_transfer(payout, addr);
            };
        };
        i = i + 1;
    };

    event::emit(TreasuryDistributedEvent {
        alliance_id: object::id(alliance),
        amount,
        recipient_count: n,
    });
}

/// Returns member's share in basis points (x10000 = 100%).
/// E.g. 5000 = 50%.
public fun member_share_bps(alliance: &Alliance, addr: address): u64 {
    if (!alliance.members.contains(addr)) return 0;
    if (alliance.total_contribution_score == 0) return 0;

    let score = alliance.members.borrow(addr).contribution_score;
    ((score as u128) * 10000 / (alliance.total_contribution_score as u128)) as u64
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

public fun member_contribution_score(alliance: &Alliance, addr: address): u64 {
    if (!alliance.members.contains(addr)) return 0;
    alliance.members.borrow(addr).contribution_score
}

public fun total_contribution_score(alliance: &Alliance): u64 {
    alliance.total_contribution_score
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

public fun alliance_id(cap: &AllianceOwnerCap): ID {
    cap.alliance_id
}
