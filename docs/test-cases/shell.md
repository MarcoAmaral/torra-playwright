# Shell cases

### TC-TORRA-001 The site root redirects to Torra and the shell shows its landmarks

- **Basis:** V10-SHELL-01
- **Technique:** Use case
- **Tags:** @smoke @e2e @p0 @automated @shell
- **Spec:** tests/ui/shell.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the site root.
- **Expected:** The URL ends in /torra. The logo, the navigation with Shop, Contact and API, the main region and the footer are visible.

### TC-TORRA-002 The release picker shows v1.0 and the cart is empty

- **Basis:** V10-SHELL-02
- **Technique:** Checklist-based
- **Tags:** @smoke @e2e @p0 @automated @shell
- **Spec:** tests/ui/shell.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the site root.
- **Expected:** The Release picker has v1.0 selected, with the option text "v1.0 · catalogue". The cart is named "Cart, 0 items".

### TC-TORRA-003 Navigation leads to each page

- **Basis:** V10-SHELL-03
- **Technique:** Use case
- **Tags:** @regression @e2e @p1 @automated @shell
- **Spec:** tests/ui/shell.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page. 2. Click Shop, Contact or API in the main navigation.
- **Expected:** Shop opens /torra/shop with the heading Shop. Contact opens /torra/contact with Contact the roastery. API opens /torra/api-docs with API docs.

### TC-TORRA-004 The skip link moves focus to the main content

- **Basis:** V10-SHELL-04
- **Technique:** Use case
- **Tags:** @regression @e2e @p2 @automated @shell
- **Spec:** tests/ui/shell.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page. 2. Press Tab. 3. Press Enter.
- **Expected:** The first Tab focuses "Skip to main content"; Enter moves focus to the main region.

### TC-TORRA-005 The release picker offers the shipped releases

- **Basis:** V10-SHELL-05
- **Technique:** Decision table
- **Tags:** @regression @e2e @p2 @automated @shell
- **Spec:** tests/ui/shell.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Read /torra/api/releases. 2. Open the home page.
- **Expected:** "v1.0 · catalogue" is selected, and the enabled options are exactly the releases the API marks as shipped.

### TC-TORRA-006 Closing the reset dialog sends nothing

- **Basis:** V10-SHELL-06
- **Technique:** State transition
- **Tags:** @regression @e2e @p2 @automated @shell
- **Spec:** tests/ui/reset.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the home page. 2. Open Reset practice data, then Cancel. 3. Open it again and press Escape.
- **Expected:** Each way closes the dialog, and no request goes to /torra/api/sandbox/reset.

### TC-TORRA-007 Reset sends one request and says so

- **Basis:** V10-SHELL-06
- **Technique:** State transition
- **Tags:** @regression @e2e @p1 @automated @shell
- **Spec:** tests/ui/reset.spec.ts
- **Preconditions:** A v1.0 sandbox. The test resets its data.
- **Steps:** 1. Open the home page. 2. Open Reset practice data and press Reset. 3. Open the shop.
- **Expected:** Exactly one POST to /torra/api/sandbox/reset, the dialog closes, the status reads "Practice data reset." and the shop still lists 24 coffees.

### TC-TORRA-008 An unknown address shows the not-found page

- **Basis:** V10-SHELL-07
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @shell
- **Spec:** tests/ui/not-found.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/no-such-page. 2. Follow "Back to the home page".
- **Expected:** The heading "Page not found" shows, and the link leads to the home page (/torra), where the heading "Brazilian coffee, roasted to order" shows.
