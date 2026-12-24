# Test cases

One file per feature. Each case is written by hand and traced to the test basis in docs/test-basis. The matrix in
docs/traceability.md is generated from these files; `npm run trace:check` fails when a case, a spec or the matrix
disagree.

A case's expected result comes from the test basis, not from what the shop happens to do today.

## Format

```markdown
### TC-TORRA-030 The shop lists seven coffees

- **Basis:** V10-SHOP-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @e2e @p0 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop.
- **Expected:** The Shop heading and 7 coffee cards, among them Sul de Minas and Mogiana Dark.
```

- **Basis:** one or more basis ids, separated by commas.
- **Spec:** the spec file, or `postman/torra.postman_collection.json`. A manual case writes
  `manual-only — <reason>`.
- A spec's test titles start with the case id and a space (`TC-TORRA-030 ...`). One case may have several tests,
  each starting with the same id.

A basis item is one line: `- **V10-SHOP-01** The shop lists every coffee in the catalogue.`

## Techniques

Equivalence partitioning, Boundary value analysis, Decision table, State transition, Error guessing, Use case,
Checklist-based.

## Tags

Every case carries exactly one tag from each of the first four groups, and a feature tag.

| Group      | Tags                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------- |
| Suite      | `@smoke` `@sanity` `@regression`                                                                                      |
| Level      | `@unit` `@integration` `@api` `@e2e` (`@manual` for manual cases)                                                     |
| Priority   | `@p0` `@p1` `@p2` `@p3`                                                                                               |
| Automation | `@automated` `@candidate` `@manual-only` `@deferred`                                                                  |
| Feature    | `@shell` `@home` `@shop` `@coffee` `@contact` `@docs` `@sandbox` `@products` `@platform` `@a11y` `@visual` `@postman` |

## Id ranges

| Ids     | Feature       | Ids     | Feature          |
| ------- | ------------- | ------- | ---------------- |
| 001–019 | shell         | 110–119 | health, releases |
| 020–029 | home          | 120–139 | sandbox          |
| 030–049 | shop          | 140–169 | products API     |
| 050–069 | coffee        | 170–199 | contact API      |
| 070–099 | contact page  | 200–209 | rate limit       |
| 100–109 | API docs page | 210–239 | accessibility    |
| 240–259 | screenshots   | 260–289 | Postman          |
