# TOTOO AI: Firestore Security Specifications

This document defines the zero-trust secure data design boundaries and specifies the "Dirty Dozen" injection payloads used to verify that no user can bypass access rules.

## Part 1: Core Datastore Invariants

1. **User Account Separation**: A user's top-level document `/users/{userId}` can only be queried, read, and maintained by the verified account owner (`request.auth.uid == userId`).
2. **Strict Email Verification**: Write actions to critical collections (such as chats, custom instructions, and settings) mandate both standard session login *and* email verification (`request.auth.token.email_verified == true`).
3. **Conversational Ownership (Derived Gate)**: Conversations (`/users/{userId}/chats/{chatId}`) and nested messages can solely be accessed by the parent account owner. Cross-user reading is blocked.
4. **Cognitive Memory Isolation**: Facts extracted during workflows (`/users/{userId}/memories/{memoryId}`) are personal rules and instructions injected into model queries. No reader can scrape these guidelines except the owner.
5. **Temporal Immutable Invariant**: Timestamps such as `createdAt` cannot be updated or modified back-in-time post creation. They must strictly match `request.time`.

---

## Part 2: The "Dirty Dozen" Vulnerability Payloads

The following payloads represent real adversarial attacks blocked by TOTOO AI's `firestore.rules`:

### 1. Identity Spoofing (Owner Tampering)
*   **Vector**: User `attacker_uid` attempts to update `/users/target_uid` to mutate fields.
*   **Result**: `PERMISSION_DENIED` - UID checking blocks writes where `request.auth.uid != target_uid`.

### 2. Privilege Escalation (Self-Assigned Pro/Enterprise)
*   **Vector**: A standard Free user attempts to write a user profile setting their `tier` to `Enterprise` without paying.
*   **Result**: `PERMISSION_DENIED` - `tier` fields are protected during self-service updates and can only be altered by authorized payment processes.

### 3. Ghost Field Mutation (Shadow Write)
*   **Vector**: Injecting an unmapped field `isAdmin: true` into a profile update to force role elevation.
*   **Result**: `PERMISSION_DENIED` - The strict key matching helper checks `affectedKeys().hasOnly(['name', 'email', 'avatar'])`.

### 4. Cross-User Conversation Scrape
*   **Vector**: User `attacker_uid` queries `/users/victim_uid/chats` to view private prompt nodes.
*   **Result**: `PERMISSION_DENIED` - Read blocks mandate that the collection parent folder matches `request.auth.uid`.

### 5. ID Poisoning (DOS Attack on Wallet)
*   **Vector**: Injecting custom document ID `../../attacker_junk_path` or a 5KB key to corrupt indexes.
*   **Result**: `PERMISSION_DENIED` - `isValidId()` limits IDs to standard alphanumeric patterns matching `'^[a-zA-Z0-9_\-]+$'` with maximum length 128 chars.

### 6. Temporal Hijack (Counterfeit Timing)
*   **Vector**: Submitting `createdAt` as a manual past date in the payload instead of `request.time`.
*   **Result**: `PERMISSION_DENIED` - Mandated server time check enforces `incoming().createdAt == request.time`.

### 7. Global Scraping Invariant (Anonymous List API Abuse)
*   **Vector**: Authenticated user lists all chats globally omitting the `userId` where-clause.
*   **Result**: `PERMISSION_DENIED` - Rule mandates `allow list: if resource.data.userId == request.auth.uid`.

### 8. Unverified Email Access
*   **Vector**: Logging in with an unverified email address and attempting to update a workspace model setting.
*   **Result**: `PERMISSION_DENIED` - Mandatory check for `request.auth.token.email_verified == true`.

### 9. Cognitive Memory Spill
*   **Vector**: Requesting memory facts list (`/users/{userId}/memories`) belonging to another user.
*   **Result**: `PERMISSION_DENIED` - Restricts read list queries to matching owner credentials only.

### 10. Memory Over-sizing (Buffer Exhaustion)
*   **Vector**: Submitting an active guidelines text of 1MB length to crash storage indexes.
*   **Result**: `PERMISSION_DENIED` - Memory text validator enforces length checking `data.text.size() <= 2000`.

### 11. Subscription State Bypass
*   **Vector**: Bypassing limits by editing the `promptsCount` metadata metrics block to reset daily usage counters.
*   **Result**: `PERMISSION_DENIED` - Restricts metadata edits to server integrations.

### 12. Nested Message Spoofing
*   **Vector**: Sending a message speech block where `chatId` field points to a conversational folder belonging to another user.
*   **Result**: `PERMISSION_DENIED` - Child message writes verify that the parent Chat entity exists and is owned by the sender.

---

## Part 3: Test Scenario Assertions

All "Dirty Dozen" payloads listed above MUST fail with `PERMISSION_DENIED` status. Let's detail the test rules implementation in `DRAFT_firestore.rules`.
