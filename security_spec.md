# EduFin Security Specification (Phase 0 — Payload-First Security TDD)

## 1. Data Invariants
1. **Default Deny**: All reads and writes to unspecified paths are denied.
2. **Verified Identity**: Write operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **No Self-Assigned Privilege**: Users creating `/users/{userId}` can only assign `role: 'student'` unless they are already recognized by `isOfficer()` (bootstrapped admin email with `email_verified == true`, or listed in `/officers/{uid}`).
4. **Bootstrapped Officer Authority**: `giridharan0204@gmail.com` (with `email_verified == true`) is the bootstrapped administrator able to manage `/officers/{officerId}` and correct terminal application states.
5. **Student Isolation (PII Protection)**: Students can only `get` and `list` `/users/{theirUid}`, `/loanApplications` where `studentId == request.auth.uid`, and `/statusHistory` where `studentId == request.auth.uid`.
6. **Immutable Ownership & Timestamps**: `studentId`, `applicationId`, `createdAt` on `/loanApplications` and `uid`, `createdAt` on `/users` cannot be altered after creation. All creation and update timestamps must equal `request.time`.
7. **Atomic Submission Audit**: Creating a `loanApplication` enforces initial `status: 'Submitted'`, empty `remarks: ''`, and parent profile existence (`/users/{uid}`). The matching `statusHistory` record enforces `existsAfter` and matching `studentId`.
8. **Action-Based Officer Updates**: Officers can only update `['status', 'remarks', 'updatedAt']` on `/loanApplications`. Terminal states (`Approved`, `Rejected`) are locked against non-admin officers.
9. **Immutable Audit Trail**: `/statusHistory` entries cannot be updated or deleted by students or regular officers.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Role Escalation**: Student registers `/users/stu1` with `{ role: "officer" }` -> DENIED.
2. **Profile Role Tampering**: Student updates `/users/stu1` changing `role` from `"student"` to `"officer"` -> DENIED.
3. **Email Spoof Admin**: Unverified token (`email_verified: false`) matching admin email attempts officer `list` on `/loanApplications` -> DENIED.
4. **Cross-Student Read**: Student A calls `get` or `list` without `studentId == stuA` on `/loanApplications` -> DENIED.
5. **Shadow Ghost Field**: Student submits `/loanApplications/EDU-2026-AAA111` with extra key `isApproved: true` -> DENIED.
6. **Forged Initial Status**: Student submits `/loanApplications/EDU-2026-BBB222` with `status: "Approved"` -> DENIED.
7. **Student Self-Approval**: Student updates their own loan application to `status: "Approved"` -> DENIED.
8. **Spoofed Student ID**: Student A submits application with `studentId: "stuB"` -> DENIED.
9. **Value Poisoning**: Officer updates `loanAmount` or sets `remarks` to a 2000-character string -> DENIED.
10. **Forged Timestamp**: Client submits `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()` -> DENIED.
11. **ID Poisoning**: Client writes document with 200-character ID or invalid characters (`../bad`) -> DENIED.
12. **Audit Log Tampering**: Student or officer attempts to `update` or `delete` an existing `/statusHistory` record -> DENIED.
