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
- **Spec:** tests/api/sandbox-lifecycle.spec.ts
- **Preconditions:** A sandbox the test creates for itself.
- **Steps:** 1. PATCH /torra/api/sandbox with {"mode":"clean"} and no clean key.
- **Expected:** Status 403 and the error code clean_key_required.

### TC-TORRA-122 A pool sandbox matches the schema

- **Basis:** V10-SANDBOX-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** A clean sandbox from the pool.
- **Steps:** 1. GET /torra/api/sandbox with the sandbox.
- **Expected:** Status 200 and a body that matches SandboxDto in the OpenAPI document.

### TC-TORRA-123 A sandbox through its lifecycle

- **Basis:** V10-SANDBOX-03, V10-SANDBOX-07
- **Technique:** State transition
- **Tags:** @regression @api @p1 @automated @sandbox
- **Spec:** tests/api/sandbox-lifecycle.spec.ts
- **Preconditions:** None. The test creates one sandbox without the clean key and leaves it in standard mode.
- **Steps:** 1. POST /torra/api/sandbox with no sandbox header. 2. PATCH {"mode":"clean"} without the clean key. 3. Switch the sandbox to clean mode with the clean key. 4. PATCH {"release":"v1.0"} without the clean key. 5. Switch the sandbox to clean mode with the clean key again. 6. PATCH {"mode":"standard"}. 7. POST /torra/api/sandbox/reset. 8. GET /torra/api/products.
- **Expected:** 1. Status 201, standard mode, on the release GET /torra/api/releases names as latest. 2. Status 403, error code clean_key_required. 3. Clean mode. 4. Status 200, back in standard mode on v1.0. 5. Clean mode. 6. Status 200, standard. 7. Status 200 and a SandboxDto. 8. The catalogue lists the 24 coffees.

### TC-TORRA-125 The header wins over the cookie

- **Basis:** V10-SANDBOX-04
- **Technique:** Decision table
- **Tags:** @regression @api @p2 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** Two different clean sandboxes from the pool, A and B.
- **Steps:** 1. GET /torra/api/sandbox with the header X-Torra-Sandbox set to A and the cookie torra_sandbox set
  to B.
- **Expected:** Status 200 and the sandbox returned is A.

### TC-TORRA-126 Unknown sandbox ids are refused

- **Basis:** V10-SANDBOX-05
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/api/sandbox with X-Torra-Sandbox set to a random UUID. 2. Again with the value
  not-a-uuid.
- **Expected:** Both answer status 401 and the error code sandbox_expired.

### TC-TORRA-127 The catalogue needs a sandbox

- **Basis:** V10-SANDBOX-05
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @sandbox
- **Spec:** tests/api/sandbox.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/api/products with no sandbox header and no sandbox cookie.
- **Expected:** Status 401 and the error code sandbox_required.
