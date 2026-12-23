# Sandbox cases

### TC-TORRA-120 A pool sandbox is clean and on v1.0

- **Basis:** V10-SANDBOX-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @api @p0 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** A clean sandbox from the pool.
- **Steps:** 1. GET /torra/api/sandbox with the sandbox.
- **Expected:** Status 200. The sandbox has mode clean and release v1.0.

### TC-TORRA-121 Changing the mode without the clean key is refused

- **Basis:** V10-SANDBOX-02
- **Technique:** Error guessing
- **Tags:** @smoke @api @p0 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** A sandbox the test creates for itself.
- **Steps:** 1. PATCH /torra/api/sandbox with {"mode":"clean"} and no clean key.
- **Expected:** Status 403 and the error code clean_key_required.
