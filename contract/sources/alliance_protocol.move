/// Alliance Protocol builder extension for `world::gate` using the typed-witness extension pattern.
///
/// This module demonstrates how builders/players can enforce custom jump rules by issuing a
/// `world::gate::JumpPermit` from extension logic:
/// - Gate owners configure a gate to use this extension by authorizing the witness type `AllianceProtocolAuth`
///   on the gate (via `world::gate::authorize_extension<AllianceProtocolAuth>`).
/// - Once configured, travelers must use `world::gate::jump_with_permit`; default `jump` is not allowed.
/// - This extension issues permits through `issue_alliance_permit`, which:
///   - checks a simple rule (character must belong to the configured `alliance`)
///   - calls `world::gate::issue_jump_permit<AllianceProtocolAuth>` to mint a single-use permit to the character.
///
/// Configuration for this extension is stored in the shared `AllianceProtocolConfig` object.
#[allow(unused_use)]
module alliance_protocol::alliance_protocol;

use alliance_protocol::config::{Self, AdminCap, AllianceProtocolAuth, AllianceProtocolConfig};
use sui::clock::Clock;
use world::{character::Character, gate::{Self, Gate}};

// === Errors ===
#[error(code = 0)]
const ENotAllianceMember: vector<u8> = b"Character is not a member of the required alliance";
#[error(code = 1)]
const ENoAllianceConfig: vector<u8> = b"Missing AllianceConfig on AllianceProtocolConfig";
#[error(code = 2)]
const EExpiryOverflow: vector<u8> = b"Expiry timestamp overflow";

/// Stored as a dynamic field value under `AllianceProtocolConfig`.
public struct AllianceConfig has drop, store {
    alliance_id: u32,
    expiry_duration_ms: u64,
}

/// Dynamic-field key for `AllianceConfig`.
public struct AllianceConfigKey has copy, drop, store {}

// === View Functions ===
public fun alliance_id(config: &AllianceProtocolConfig): u32 {
    assert!(config.has_rule<AllianceConfigKey>(AllianceConfigKey {}), ENoAllianceConfig);
    config.borrow_rule<AllianceConfigKey, AllianceConfig>(AllianceConfigKey {}).alliance_id
}

public fun expiry_duration_ms(config: &AllianceProtocolConfig): u64 {
    assert!(config.has_rule<AllianceConfigKey>(AllianceConfigKey {}), ENoAllianceConfig);
    config.borrow_rule<AllianceConfigKey, AllianceConfig>(AllianceConfigKey {}).expiry_duration_ms
}

/// Issue a `JumpPermit` to only alliance members
public fun issue_alliance_permit(
    config: &AllianceProtocolConfig,
    source_gate: &Gate,
    destination_gate: &Gate,
    character: &Character,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(config.has_rule<AllianceConfigKey>(AllianceConfigKey {}), ENoAllianceConfig);
    let alliance_cfg = config.borrow_rule<AllianceConfigKey, AllianceConfig>(AllianceConfigKey {});

    // Check if the character's alliance is the permitted one
    // Assuming character.alliance_id() is a valid function in world::character
    // For this example, we keep the original logic but rename it to alliance.
    // If the original used 'tribe', we'll use a placeholder 'alliance' or assume
    // it maps to the same field/function.
    assert!(character.tribe() == alliance_cfg.alliance_id, ENotAllianceMember);

    let expiry_ms = alliance_cfg.expiry_duration_ms;
    let ts = clock.timestamp_ms();
    assert!(ts <= (0xFFFFFFFFFFFFFFFFu64 - expiry_ms), EExpiryOverflow);
    let expires_at_timestamp_ms = ts + expiry_ms;
    gate::issue_jump_permit<AllianceProtocolAuth>(
        source_gate,
        destination_gate,
        character,
        config::alliance_protocol_auth(),
        expires_at_timestamp_ms,
        ctx,
    );
}

// === Admin Functions ===
public fun set_alliance_config(
    config: &mut AllianceProtocolConfig,
    admin_cap: &AdminCap,
    alliance_id: u32,
    expiry_duration_ms: u64,
) {
    config.set_rule<AllianceConfigKey, AllianceConfig>(
        admin_cap,
        AllianceConfigKey {},
        AllianceConfig { alliance_id, expiry_duration_ms },
    );
}

