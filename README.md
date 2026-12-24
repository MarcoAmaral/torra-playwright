# torra-playwright

[![CI](https://github.com/MarcoAmaral/torra-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/MarcoAmaral/torra-playwright/actions/workflows/ci.yml)

A Playwright test suite that tests [Torra](https://labs.marcoamaral.com/torra) from the outside. Torra is a practice
shop with planted bugs, built for software testers: a made-up Brazilian coffee roastery, released version by version.
This suite is a portfolio piece by Marco Amaral. It only talks to the deployed site (UI and public API); it has no
access to Torra's source.

The suite runs against Torra in clean mode (no bugs), where every test is expected to pass. Clean mode needs a key
that only Marco and this repo's CI hold. Without the key only the unit tests run.

The latest nightly report is on [GitHub Pages](https://marcoamaral.github.io/torra-playwright/).

## What it covers

v1.0, end to end, with every test traced to a written test case:

- **UI:** the shell (home, navigation, the reset dialog, not found), the shop and its filters, a coffee page, the
  contact form and the API docs page. Each UI test also fails on a Content Security Policy violation.
- **API:** health, releases, sandboxes, products, contact and the rate limit, with response bodies checked against
  Torra's OpenAPI schemas.
- **Postman:** Torra's own collection with a test on every request, run with Newman.
- **Accessibility:** axe-core on every page and the reset dialog, and keyboard-only checks.
- **Visual:** screenshots of the key pages.

The API types come from Torra's published OpenAPI document. A CI step fails when that document, or the list of
requests in Torra's Postman collection, changes, so the suite never drifts silently from the API.

## Run it

```bash
npm ci
npx playwright install --with-deps chromium
TORRA_CLEAN_KEY=... npm run test:smoke   # smoke suite, needs the key
npm run test:unit                        # no key needed, no network
```

Other scripts: `npm test` (everything), `npm run lint`, `npm run typecheck`, `npm run format:check`,
`npm run contract:check` (compares Torra's live OpenAPI and Postman requests with the copies in this repo),
`npm run contract:update` (refreshes the OpenAPI copy; the Postman copy holds the tests and is edited by hand),
`npm run trace:check` and `npm run trace:update` (see Test design), and `TORRA_CLEAN_KEY=... npm run postman` (runs the
Postman collection with Newman, reports in `newman/`).
`BASE_URL` overrides the target (default `https://labs.marcoamaral.com`).

## How it is built

- **Sandboxes.** Torra gives each tester a sandbox with its own data. Global setup creates a pool of 3 clean
  sandboxes; each test is assigned one through the `X-Torra-Sandbox` header (an auto fixture). Tests that only read
  share a pool sandbox, which keeps the run inside Torra's rate limits; a test that changes data, release or mode asks
  for the `ownSandbox` fixture, a sandbox of its own. Every sandbox the run made is switched back to standard mode at
  the end of the run, so an id left in a report or a trace no longer opens clean mode. Every sandbox is recorded in `.torra/pending` (outside every uploaded path, git-ignored, owner-only)
  before it becomes clean, and taken off it only once its switch-back is confirmed. While that file or
  `.torra/release-failed` exists, CI withholds the Playwright and Newman reports, then retries the switch-back
  once and fails the job. Global teardown also sweeps every id the run created (`.torra/created`), so a test that timed out cannot leave a sandbox clean. Traces and the job log of that run
  can still hold an id until the retry works, which is why the job fails loudly. A run killed before it finishes leaves its sandboxes
  clean until they expire after 7 idle days; its uploads are withheld, and the retry step runs only if the runner survives.
- **Limits to respect.** 10 new sandboxes per IP per clock hour, 60 requests per minute per sandbox, and 60 requests
  per minute per IP for requests without a sandbox (health, releases, the docs). A push run (the smoke suite) creates
  4 sandboxes. A nightly run creates at most 8: the pool of 3, the sandboxes tests 121 and 123 and the stale-cookie
  test (040) make for themselves, and 2 for Newman. TC-TORRA-200, the rate-limit case, is deferred (`test.fixme`): the
  hosting platform's bot protection answers rapid traffic before the shop's own limit does.
- **Page objects.** UI tests use page objects that hold the locators and actions and never assert. Locators are roles,
  labels and text, never CSS structure.
- **Typed API.** `src/api/schema.d.ts` is generated from the OpenAPI document with `openapi-typescript`.
- **Projects.** `desktop-chromium` (1440x900) and `phone` (Pixel 7, UI tests only). One worker, one retry in CI.

```
playwright.config.ts   projects, reporter, global setup
src/env.ts             BASE_URL, the clean key, URL helper
src/api/               sandbox client, generated OpenAPI types
src/fixtures.ts        sandbox, api, ownSandbox and CSP fixtures
src/global-setup.ts    creates the sandbox pool and switches it back at the end
src/pages/             page objects
tests/unit/            logic of the helpers, no network
tests/api/             API tests
tests/ui/              browser tests
openapi/               pinned copy of Torra's OpenAPI document
src/postman/           the Postman drift and Newman session logic
src/trace/             reads the cases, specs and collection for the trace check
postman/               Torra's Postman collection with tests, and its environment
docs/                  test basis, test cases and the traceability matrix
scripts/               contract check, trace check, Newman runner
```

## Test design

- **Test basis** (`docs/test-basis/v1.0.md`): what v1.0 must do, one line per requirement, each with an id such as
  `V10-SHOP-01`.
- **Test cases** (`docs/test-cases/*.md`): `TC-TORRA-NNN`, one file per feature, each with its basis, technique, tags,
  steps and expected result. The format is in `docs/test-cases/README.md`.
- **Traceability matrix** (`docs/traceability.md`): generated from the cases.
- **`npm run trace:check`** fails when a case has no spec, a spec or Postman test has no case, a basis item has no
  case, or the matrix is out of date. `npm run trace:update` rewrites the matrix.

## Postman

Import `postman/torra.postman_collection.json` and `postman/torra.postman_environment.json` into Postman and select the
environment. It works with a sandbox of your own and needs no key: with `sandboxId` empty, the collection creates a
sandbox first and keeps its id. The tests pass in clean mode and can fail in standard mode by design.
`TORRA_CLEAN_KEY=... npm run postman` runs the collection with Newman in a clean sandbox of its own and switches it back
to standard afterwards; Newman is given the sandbox id only, never the key.
The Newman reports (`newman/`) leave out response bodies, the sandbox header and cookie, and the `sandboxId` variable,
so the sandbox id is not in them; if the sandbox cannot be switched back to standard, the reports are deleted.

## Tags

Every test carries one tag from each of the first four groups, so CI can filter precisely (for example
`--grep @smoke`).

| Group             | Tags                                                        |
| ----------------- | ----------------------------------------------------------- |
| Suite             | `@smoke`, `@sanity`, `@regression`                          |
| Level             | `@unit`, `@integration`, `@e2e`, `@api`, `@manual`          |
| Priority          | `@p0` (critical), `@p1` (high), `@p2` (medium), `@p3` (low) |
| Automation status | `@automated`, `@candidate`, `@manual-only`, `@deferred`     |

## CI

- **Every pull request and push to `main`:** format, lint, typecheck, the contract check, the trace check, unit tests,
  then the smoke suite. The smoke suite needs the `TORRA_CLEAN_KEY` secret; when the secret is absent (a fork) the step
  is skipped and a notice says so. The HTML report is uploaded as `playwright-report` for 14 days.
- **Nightly:** everything, including the screenshots, in the Playwright container, then the Postman collection with
  Newman. Reports are uploaded as `playwright-report` and `newman-report`. On `main`, the Playwright report is also
  published to GitHub Pages, but only when every sandbox of the run was switched back to standard.
- **Manual:** a job that renders new screenshots in the container.
- **By label:** a workflow started with `workflow_dispatch` must already be on the default branch, so a pull request can
  start the two long jobs with a label instead. Adding `run-regression` runs the nightly job on the pull request's
  merge commit; adding `update-screenshots` renders the screenshots. Each label costs the sandboxes of one run (the
  nightly creates at most 8, the screenshot job 3), so add it once and remove it before adding it again.

## When Torra ships a release

Prepare the update against staging with `BASE_URL`, and merge it right after the production release: the OpenAPI and
Postman copies (`npm run contract:update`, then the collection by hand), the screenshots, and any expectation that was
true only while v1.0 was the latest release.

## What is next

- Coverage of the releases after v1.0.
- A worked v1.0 example.
