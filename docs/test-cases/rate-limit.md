# Rate limit cases

### TC-TORRA-200 The 61st request in a minute is refused

- **Basis:** V10-LIMIT-01
- **Technique:** Boundary value analysis
- **Tags:** @regression @api @p1 @deferred @sandbox @slow
- **Spec:** tests/api/rate-limit.spec.ts
- **Preconditions:** A sandbox the test creates for itself, and a clean sandbox from the pool.
- **Steps:** 1. GET /torra/api/sandbox on the own sandbox, one request every 650 ms, until the first response that
  is not 200, sending at most 160 requests. 2. GET /torra/api/sandbox on the pool sandbox.
- **Expected:** 1. The first response that is not 200 answers 429 with the error code rate_limited and a Retry-After
  that is a whole number of seconds from 1 to 60. 2. The pool sandbox answers 200.
- **Note:** The pacing is client-side rate control, not a wait for app state. About 1.5 requests a second keeps the
  burst under the hosting platform's bot protection, and one fixed one-minute window still holds about 90 requests,
  so the 61st request in a window is reached. The run takes up to about 2 minutes.
- **Status:** Deferred. The hosting platform's bot protection on the public site answers rapid traffic from one
  address before 61 requests are reached, so the case runs only where that protection is absent. The case stays
  valid.
