# Coffee cases

### TC-TORRA-050 The coffee page lists its specs

- **Basis:** V10-COFFEE-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/coffee/sul-de-minas.
- **Expected:** About this coffee lists, in this order, Farm Sítio Água Limpa, Region Sul de Minas, MG, Variety Mundo Novo, Process Washed, Roast Light, Tasting notes Orange, Honey, Black tea, Brew it as Filter, Cold brew, Score 85 / 100, Harvest 2026.

### TC-TORRA-051 The size picker changes the price

- **Basis:** V10-COFFEE-02
- **Technique:** Decision table
- **Tags:** @regression @e2e @p1 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open Sul de Minas. 2. Choose 1 kg. 3. Choose 250 g.
- **Expected:** 250 g is selected at first with $15.90; 1 kg shows $56.50; back to 250 g shows $15.90.

### TC-TORRA-052 Every coffee's 1 kg price matches the catalogue

- **Basis:** V10-COFFEE-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Read the coffee's prices from GET /torra/api/products/<id>. 2. Open its page and choose 1 kg.
- **Expected:** The shown price is the 1 kg price in cents divided by 100, with two decimals and a $ sign, for each of the seven coffees.

### TC-TORRA-053 A blend shows several farms

- **Basis:** V10-COFFEE-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open Espresso Blend.
- **Expected:** Farm reads "Several farms".

### TC-TORRA-054 Accented names show as written

- **Basis:** V10-COFFEE-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open the shop and read the São Paulo Catuaí and Açaí Blend cards. 2. Open each coffee page.
- **Expected:** The card name, the page heading and the page title show the name exactly, accents included.

### TC-TORRA-055 The coffee page has the coffee's title

- **Basis:** V10-COFFEE-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p3 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open Sul de Minas.
- **Expected:** The page title is "Sul de Minas · Torra".

### TC-TORRA-056 The pouch image loads

- **Basis:** V10-COFFEE-04
- **Technique:** Error guessing
- **Tags:** @regression @e2e @p2 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open Sul de Minas.
- **Expected:** The image named "Sul de Minas, 250 g pouch" shows and has a natural width above zero.

### TC-TORRA-057 Odd coffee ids show the not-found page

- **Basis:** V10-COFFEE-05
- **Technique:** Error guessing
- **Tags:** @regression @e2e @p1 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/coffee/ with each id: NOPE, 300 letters a, S%C3%A3o.
- **Expected:** Each shows the "Page not found" heading.

### TC-TORRA-058 All coffees goes back to the shop

- **Basis:** V10-COFFEE-01
- **Technique:** Use case
- **Tags:** @regression @e2e @p3 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open Sul de Minas. 2. Click All coffees.
- **Expected:** The address is /torra/shop and seven cards show.

### TC-TORRA-059 A sold-out coffee says so on its page

- **Basis:** V10-COFFEE-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @coffee
- **Spec:** tests/ui/coffee.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open São Paulo Catuaí.
- **Expected:** The page says "Sold out".

### TC-TORRA-060 A null byte in a coffee address is refused, never a server error

- **Basis:** V10-COFFEE-05
- **Technique:** Error guessing
- **Tags:** @regression @api @p2 @automated @coffee
- **Spec:** tests/api/coffee-address.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Request GET /torra/coffee/%00.
- **Expected:** The platform answers 400 before the shop runs, so the shop's own not-found page cannot appear.
