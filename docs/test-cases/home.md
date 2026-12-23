# Home cases

### TC-TORRA-020 The home page leads to the shop

- **Basis:** V10-HOME-01
- **Technique:** Use case
- **Tags:** @smoke @e2e @p1 @automated @home
- **Spec:** tests/ui/home.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page. 2. Click "Shop the roasts".
- **Expected:** The heading "Brazilian coffee, roasted to order" shows, and the link opens /torra/shop.

### TC-TORRA-021 The home page features four coffees

- **Basis:** V10-HOME-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @home
- **Spec:** tests/ui/home.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page.
- **Expected:** The "From the roastery" section holds 4 coffee cards.

### TC-TORRA-022 With reduced motion the hero shows the pouch image

- **Basis:** V10-HOME-03
- **Technique:** Error guessing
- **Tags:** @regression @e2e @p2 @automated @home
- **Spec:** tests/ui/home.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Set the browser to prefer reduced motion. 2. Open the home page.
- **Expected:** The pouch image named "A Torra coffee pouch, Cerrado Mineiro medium roast, 250 g, with a small heap of roasted beans" is visible, and the console shows no error.

### TC-TORRA-023 The home page has the shop title

- **Basis:** V10-HOME-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p3 @automated @home
- **Spec:** tests/ui/home.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page.
- **Expected:** The page title is "Torra · a practice coffee shop for testers".
