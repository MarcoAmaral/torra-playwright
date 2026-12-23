# torra-playwright

[![CI](https://github.com/MarcoAmaral/torra-playwright/actions/workflows/ci.yml/badge.svg)](https://github.com/MarcoAmaral/torra-playwright/actions/workflows/ci.yml)

A Playwright test suite that tests [Torra](https://labs.marcoamaral.com/torra) from the outside. Torra is a practice
shop with planted bugs, built for software testers: a made-up Brazilian coffee roastery, released version by version.
This suite is a portfolio piece by Marco Amaral. It only talks to the deployed site (UI and public API); it has no
access to Torra's source.

The suite runs against Torra in clean mode (no bugs), where every test is expected to pass. Clean mode needs a key
that only Marco and this repo's CI hold. Without the key only the unit tests run.

## What it covers today

A smoke suite for v1.0: the shell (home page, navigation), the shop page, and the API (health, releases, sandboxes).
Each UI test also fails on a Content Security Policy violation. The API types come from Torra's published OpenAPI
document, and a CI step fails when that document changes, so the suite never drifts silently from the API.

## Run it

```bash
npm ci
npx playwright install chromium
TORRA_CLEAN_KEY=... npm run test:smoke   # smoke suite, needs the key
npm run test:unit                        # no key needed, no network
```

Other scripts: `npm test` (everything), `npm run lint`, `npm run typecheck`, `npm run format:check`,
`npm run contract:check` (compares Torra's live OpenAPI with `openapi/openapi.json`) and `npm run contract:update`.
`BASE_URL` overrides the target (default `https://labs.marcoamaral.com`).

## How it is built

- **Sandboxes.** Torra gives each tester a sandbox with its own data. Global setup creates a pool of 3 clean
  sandboxes; each test is assigned one through the `X-Torra-Sandbox` header (an auto fixture), so tests do not share
  state and the run stays inside Torra's rate limits. A test that needs a fresh sandbox asks for the `ownSandbox` fixture.
- **Limits to respect.** 10 new sandboxes per IP per clock hour (one run creates 4) and 60 requests per minute per
  sandbox.
- **Page objects.** UI tests use page objects that hold the locators and actions and never assert. Locators are roles,
  labels and test ids, never CSS structure.
- **Typed API.** `src/api/schema.d.ts` is generated from the OpenAPI document with `openapi-typescript`.
- **Projects.** `desktop-chromium` (1440x900) and `phone` (Pixel 7, UI tests only). One worker, one retry in CI.

```
playwright.config.ts   projects, reporter, global setup
src/env.ts             BASE_URL, the clean key, URL helper
src/api/               sandbox client, generated OpenAPI types
src/fixtures.ts        sandbox, api, ownSandbox and CSP fixtures
src/global-setup.ts    creates the sandbox pool
src/pages/             page objects
tests/unit/            logic of the helpers, no network
tests/api/             API tests
tests/ui/              browser tests
openapi/               pinned copy of Torra's OpenAPI document
scripts/               contract check
```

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

GitHub Actions on every pull request and push to `main`: format, lint, typecheck, the contract check, unit tests, then
the smoke suite. The smoke suite needs the `TORRA_CLEAN_KEY` secret; when the secret is absent (a fork) the step is
skipped and a notice says so. The HTML report is uploaded as the `playwright-report` artifact for 14 days.

## What is next

- v1.0 coverage beyond smoke: catalogue, API schema checks, Postman/Newman, accessibility, visual.
- A worked v1.0 example.
- Nightly runs per release.
