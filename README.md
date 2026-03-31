# ALLIANCE PROTOCOL
### Sovereign Organization Framework for EVE Frontier

**ALLIANCE_PROTOCOL** is an on-chain governance and tactical coordination layer built for the EVE Frontier ecosystem. It enables players to move beyond simple social groups into cryptographically enforced sovereign entities. 

By leveraging the **Sui Stack**, the protocol integrates directly with **Smart Gates** for territorial control and **Sui Seal** for secure information asymmetry.

---

## 🛠 CORE PROTOCOL MODULES

### 1. The Sovereign Shell (`alliance.move`)
The foundation of the organization. It tracks membership, hierarchical roles (Owner, Officer, Member), and manages a shared SUI Treasury.
*   **Programmable Recruitment:** Set entry requirements based on EVE Character profile data (e.g., Tribe ID or minimum "Memories").
*   **On-chain War-Chest:** A native SUI balance governed by the alliance, allowing for collective industrial scaling or mercenary contracts.

### 2. Tactical Gatekeeper (`alliance_gates.move`)
A builder extension for the EVE `world::gate`. This module allows an Alliance to "claim" a stargate.
*   **Automated Border Control:** Configure gates to automatically issue `JumpPermits` ONLY to verified alliance members.
*   **Dynamic Policy:** Update access rules in real-time (e.g., changing expiry durations or authorized Tribe IDs) via the Command Center.

### 3. The Shadow Archive (`alliance_intel.move`)
Utilizing the **Sui Seal** pattern to solve the "Intel Leak" problem in EVE.
*   **Namespace Gating:** All intelligence resources (fleet positions, production schedules, spy reports) are cryptographically tied to the Alliance ID.
*   **On-chain Access Verification:** Decryption keys are only released if the Move contract confirms the user is a current member of the alliance through a `seal_approve` dry-run.

---

## 🚀 GAMEPLAY SCENARIOS

### Scenario A: The Sovereign Border
**The Setup:** The "Iron Syndicate" alliance discovers a high-yield resource sector accessible only through a single stargate.
**The Gameplay:** The Syndicate leader deploys an Alliance Protocol configuration to that gate. Outsiders attempting to jump are denied access by the gate's smart contract. Only Syndicate pilots, verified on-chain, are issued the jump permits needed to pass through. Territorial control is no longer just about "being there"—it's written into the physics of the gate.

### Scenario B: The Black Market Intel Trade
**The Setup:** A scout from "Void Pathfinders" finds the exact coordinates of a massive enemy industrial ship.
**The Gameplay:** The scout creates an "Intel Resource" in the Vault. Instead of posting it on a public Discord, they "Seal" it. This data is now invisible to everyone, including the blockchain itself. To view it, a member must request a decryption key. If an officer kicks a member for being a suspected spy, that user's access to the intel is instantly and permanently revoked by the blockchain, as they can no longer pass the `seal_approve_intel` check.

### Scenario C: Industrial Group-Funding
**The Setup:** An alliance needs 5,000 SUI to commission a massive Smart Assembly for ship manufacturing.
**The Gameplay:** Members use the **Treasury Module** to contribute SUI directly to the Alliance object. This shared pool is transparently tracked. The Alliance Owner can then use the `withdraw` function (protected by the `AdminCap`) to fund the construction, creating a decentralized industrial powerhouse where every pilot has a stake in the outcome.

---

## 💻 TECHNICAL STACK (2026 STANDARDS)

*   **Smart Contracts:** Sui Move (Edition 2024)
*   **Frontend:** React (TypeScript) + Tailwind CSS
*   **Communication:** High-performance **Sui gRPC** for live object tracking and **Sui Json-RPC** for event discovery.
*   **Identity:** Integration with `@evefrontier/dapp-kit` for EVE Character resolution.
*   **Security:** Cryptographic data gating via **Sui Seal**.

---

## 📊 DEPLOYMENT LOG (TESTNET_UTOPIA)

*   **Package ID:** `0x333bf921e6bcf6e52cbd3da8c9a0527ecbf0a62f5be831aeff1fb37be94108d6`
*   **Protocol Config:** `0x23bcf981903e529cc9b5de40a594726688c7a3f0018e0b7127ae53a6d73cface`
*   **Admin Capability:** `0x74622ff16e2a85e23dfddf1ed55ebb80f13f52f2017e63a05e12618ea7ae0f5d`

---

## 🛠 INSTALLATION & EXECUTION

1.  **Frontend Setup:**
    ```bash
    cd frontend
    bun install
    bun dev
    ```
2.  **Contract Interaction:**
    Ensure your wallet is connected to **Sui Testnet** and you have an **EVE Character Profile** registered to use the Join and Intel functions.

---
*Developed for the EVE Frontier × Sui Hackathon 2026*
