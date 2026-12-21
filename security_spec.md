# Firestore Security Specification

## 1. Data Invariants
1. **Owner Isolation**: Every `WorkspaceRecord` belongs strictly to a single authenticated, email-verified user (`ownerId == request.auth.uid`). No user may read, list, update, or delete another user's records.
2. **PII Isolation**: `UserProfile` documents at `/users/{userId}` contain `email` PII and may only be read (`get`), created, updated, or deleted by the matching `request.auth.uid`. Blanket `list` queries on `/users` are denied.
3. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation, `createdAt` is immutable on update, and `updatedAt` must equal `request.time` on update.
4. **Terminal State Locking**: Once a `WorkspaceRecord` transitions to `status == 'archived'`, no further updates are permitted.
5. **Strict Key & Size Enforcement**: No extra ("shadow") keys are permitted. All string fields enforce explicit `min`/`max` `.size()` bounds and ID fields enforce `^[a-zA-Z0-9_\-]+$`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return `PERMISSION_DENIED`)
1. **Unauthenticated List**: Anonymous `list` on `/records`.
2. **Unscoped List Query**: Authenticated `list` on `/records` without filtering `ownerId == request.auth.uid`.
3. **Cross-Owner Get**: Authenticated `get` on `/records/otherUserRecordId` where `ownerId != request.auth.uid`.
4. **Cross-Owner User PII Get**: Authenticated `get` on `/users/otherUserUid`.
5. **User Collection Enumeration**: Authenticated `list` on `/users`.
6. **Identity Spoofing on Create**: `create` on `/records/{id}` with `ownerId: "victim_uid"`.
7. **Shadow Field Injection**: `create` on `/records/{id}` with extra field `isAdmin: true`.
8. **Client-Spoofed Timestamp**: `create` on `/records/{id}` with a hardcoded past `Timestamp` instead of `serverTimestamp()`.
9. **Unverified Email Write**: `create` on `/records/{id}` when `request.auth.token.email_verified == false`.
10. **Path ID Poisoning**: `create` on `/records/bad$id/..` or a 200-char record ID.
11. **Oversized Content Payload**: `create` on `/records/{id}` with `content` exceeding 2000 characters.
12. **Terminal State Bypass**: `update` on an `archived` record attempting to revert `status` to `'active'` or mutate `title`.
