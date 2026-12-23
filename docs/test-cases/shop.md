# Shop cases

### TC-TORRA-030 The shop lists seven coffees

- **Basis:** V10-SHOP-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @e2e @p0 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop.
- **Expected:** The Shop heading and 7 coffee cards, among them Sul de Minas and Mogiana Dark.

### TC-TORRA-031 Each roast filter shows its coffees

- **Basis:** V10-SHOP-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop. 2. Choose a roast: Light, Medium, Medium-dark, Dark, one at a time.
- **Expected:** Light shows Sul de Minas; Medium shows Cerrado Mineiro, Swiss Water Decaf and São Paulo Catuaí; Medium-dark shows Espresso Blend and Açaí Blend; Dark shows Mogiana Dark. The URL carries roast=<value> and the count text matches the cards.

### TC-TORRA-032 Each origin filter shows its coffees

- **Basis:** V10-SHOP-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop. 2. Choose an origin: Minas Gerais, São Paulo, Blend, one at a time.
- **Expected:** Minas Gerais shows Cerrado Mineiro, Sul de Minas and Swiss Water Decaf; São Paulo shows Mogiana Dark and São Paulo Catuaí; Blend shows Espresso Blend and Açaí Blend. The URL carries origin=<value> and the count text matches the cards.

### TC-TORRA-033 Each brew-method filter shows its coffees

- **Basis:** V10-SHOP-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop. 2. Choose a brew method: Espresso, Filter, French press, Moka pot, Cold brew, one at a time.
- **Expected:** Each method shows exactly the coffees whose brew methods include it (catalogue table in the basis). The URL carries brewMethod=<value> and the count text matches the cards.

### TC-TORRA-034 A filter in the URL applies on load

- **Basis:** V10-SHOP-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/shop?roast=dark.
- **Expected:** One card (Mogiana Dark) and the Roast control shows Dark selected.

### TC-TORRA-035 Filters with no match say so

- **Basis:** V10-SHOP-02
- **Technique:** Decision table
- **Tags:** @regression @e2e @p2 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/shop?roast=light&origin=São Paulo.
- **Expected:** The message "No coffee matches these filters." shows and no card is listed.

### TC-TORRA-036 All clears a filter

- **Basis:** V10-SHOP-02
- **Technique:** State transition
- **Tags:** @regression @e2e @p3 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/shop?roast=dark. 2. In Roast, choose All.
- **Expected:** Seven cards show and the URL has no roast parameter.

### TC-TORRA-037 Stock labels around the low-stock limit

- **Basis:** V10-SHOP-03
- **Technique:** Boundary value analysis
- **Tags:** @regression @e2e @p2 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop.
- **Expected:** Mogiana Dark (stock 3) shows "Only 3 left", Espresso Blend (2) "Only 2 left", Swiss Water Decaf (1) "Only 1 left", São Paulo Catuaí (0) "Sold out". Açaí Blend (12) and Cerrado Mineiro (40) show neither.

### TC-TORRA-038 A card leads to its coffee

- **Basis:** V10-SHOP-04
- **Technique:** Use case
- **Tags:** @smoke @e2e @p1 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop. 2. Click the Sul de Minas card's name.
- **Expected:** The address is /torra/coffee/sul-de-minas and the heading is Sul de Minas.

### TC-TORRA-039 A card shows notes and the 250 g price

- **Basis:** V10-SHOP-04
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @shop
- **Spec:** tests/ui/shop.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop.
- **Expected:** The Sul de Minas card shows the notes (Orange) and the 250 g price $15.90.

### TC-TORRA-040 A stale sandbox cookie is replaced

- **Basis:** V10-SANDBOX-06
- **Technique:** Error guessing
- **Tags:** @regression @e2e @p2 @automated @shop
- **Spec:** tests/ui/desktop-only/stale-sandbox.spec.ts
- **Preconditions:** A browser with no sandbox header and a torra_sandbox cookie holding a random UUID.
- **Steps:** 1. Open the shop.
- **Expected:** The shop lists seven coffees and the page sent exactly one POST /torra/api/sandbox.
