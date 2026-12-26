# Screenshot cases

These run only in the Playwright container in CI (TORRA_VISUAL=1); anywhere else they are skipped.

### TC-TORRA-240 The home page looks as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open /torra/ and wait for the featured coffees. 2. Compare the viewport with the approved screenshot, masking the hero image.
- **Expected:** The viewport matches home.png within 0.2% of pixels; the hero image is masked.

### TC-TORRA-241 The shop looks as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open the shop and wait for the 24 coffee cards. 2. Compare the viewport with the approved screenshot.
- **Expected:** The viewport matches shop.png within 0.2% of pixels.

### TC-TORRA-242 A coffee page looks as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open /torra/coffee/sul-de-minas and wait for the specs. 2. Compare the viewport with the approved screenshot.
- **Expected:** The viewport matches coffee.png within 0.2% of pixels.

### TC-TORRA-243 The contact page looks as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open the contact page. 2. Compare the viewport with the approved screenshot.
- **Expected:** The viewport matches contact.png within 0.2% of pixels.

### TC-TORRA-244 The API docs look as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open the API docs. 2. Compare the viewport with the approved screenshot.
- **Expected:** The viewport matches api-docs.png within 0.2% of pixels.

### TC-TORRA-245 The not-found page looks as approved

- **Basis:** V10-VISUAL-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @visual
- **Spec:** tests/visual/pages.spec.ts
- **Preconditions:** A clean v1.0 sandbox. A 1440x900 viewport in the Playwright container.
- **Steps:** 1. Open a path that does not exist. 2. Compare the viewport with the approved screenshot.
- **Expected:** The viewport matches not-found.png within 0.2% of pixels.
