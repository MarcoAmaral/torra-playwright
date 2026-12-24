# Platform API cases

### TC-TORRA-110 The health endpoint reports ok

- **Basis:** V10-PLATFORM-01
- **Technique:** Use case
- **Tags:** @smoke @api @p0 @automated @platform
- **Spec:** tests/api/health.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/api/health.
- **Expected:** Status 200 and the body {"status":"ok"}.

### TC-TORRA-111 The releases list names a shipped latest release

- **Basis:** V10-PLATFORM-02
- **Technique:** Use case
- **Tags:** @smoke @api @p0 @automated @platform
- **Spec:** tests/api/releases.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/api/releases.
- **Expected:** Status 200, a body matching ReleasesDto, and the release named as latest listed with shipped true.

### TC-TORRA-112 v1.0 is shipped

- **Basis:** V10-PLATFORM-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @platform
- **Spec:** tests/api/releases.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/api/releases.
- **Expected:** Status 200 and the releases include v1.0 with shipped true.
