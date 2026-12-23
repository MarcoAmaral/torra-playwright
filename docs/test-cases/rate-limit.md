# Rate limit cases

### TC-TORRA-200 The 61st request in a minute is refused

- **Basis:** V10-LIMIT-01
- **Technique:** Boundary value analysis
- **Tags:** @regression @api @p1 @automated @sandbox
- **Spec:** tests/api/rate-limit.spec.ts
- **Preconditions:** A sandbox the test creates for itself, and a clean sandbox from the pool.
- **Steps:** 1. GET /torra/api/sandbox on the own sandbox until the first 429, sending at most 121 requests. 2.
  GET /torra/api/sandbox on the pool sandbox.
- **Expected:** 1. The refused request answers 429 with the error code rate_limited and a Retry-After that is a
  whole number of seconds from 1 to 60. 2. The pool sandbox answers 200.
