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
