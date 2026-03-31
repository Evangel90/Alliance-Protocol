module alliance_protocol::alliance_intel;

use alliance_protocol::alliance::{Self, Alliance};
use std::vector;

/// Error codes
const ENoAccess: u64 = 0;
const EInvalidNamespace: u64 = 1;

/// Helper to check if a vector is a prefix of another.
/// Used to ensure this Alliance only approves resources in its namespace.
public fun is_prefix(prefix: &vector<u8>, data: &vector<u8>): bool {
    let prefix_len = vector::length(prefix);
    if (vector::length(data) < prefix_len) {
        return false
    };
    let mut i = 0;
    while (i < prefix_len) {
        if (vector::borrow(prefix, i) != vector::borrow(data, i)) {
            return false
        };
        i = i + 1;
    };
    true
}

/// The core Seal approval function.
/// Key servers will dry-run this function to verify access.
///
/// @param id The resource ID (e.g. Walrus blob ID) being accessed.
/// @param alliance The Alliance object governing this resource.
/// @param ctx The transaction context.
entry fun seal_approve_intel(id: vector<u8>, alliance: &Alliance, ctx: &TxContext) {
    let caller = ctx.sender();
    
    // 1. Authorization: Only alliance members can access protected intel.
    assert!(alliance::is_member(alliance, caller), ENoAccess);

    // 2. Namespacing: Ensure the resource ID belongs to this alliance's namespace.
    // The namespace is the Alliance's UID bytes.
    let namespace = object::uid_to_bytes(alliance::alliance_uid(alliance));
    assert!(is_prefix(&namespace, &id), EInvalidNamespace);

    // If both checks pass, the function finishes successfully (doesn't abort).
    // The Seal key servers see this as a "Green Light" to release the decryption key.
}

/// Utility for frontend to know what prefix to use when encrypting data for this alliance.
public fun get_namespace(alliance: &Alliance): vector<u8> {
    object::uid_to_bytes(alliance::alliance_uid(alliance))
}
