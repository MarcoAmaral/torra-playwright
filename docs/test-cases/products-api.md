# Products API cases

### TC-TORRA-140 The catalogue lists seven coffees

- **Basis:** V10-PRODUCTS-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @api @p0 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products.
- **Expected:** Status 200, a body matching ProductListDto, and the seven ids cerrado-mineiro, sul-de-minas, mogiana-dark, espresso-blend, swiss-water-decaf, sao-paulo-catuai and acai-blend.

### TC-TORRA-141 Each roast filter returns its coffees

- **Basis:** V10-PRODUCTS-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products?roast=<value> for light, medium, medium-dark and dark, one at a time.
- **Expected:** Status 200, ProductListDto, and only coffees of that roast: light has sul-de-minas; medium has cerrado-mineiro, swiss-water-decaf and sao-paulo-catuai; medium-dark has espresso-blend and acai-blend; dark has mogiana-dark.

### TC-TORRA-142 Each origin filter returns its coffees

- **Basis:** V10-PRODUCTS-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products?origin=<value> for Minas Gerais, São Paulo and Blend, one at a time.
- **Expected:** Status 200, ProductListDto, and only coffees of that origin: Minas Gerais has cerrado-mineiro, sul-de-minas and swiss-water-decaf; São Paulo has mogiana-dark and sao-paulo-catuai; Blend has espresso-blend and acai-blend.

### TC-TORRA-143 Each brew-method filter returns its coffees

- **Basis:** V10-PRODUCTS-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products?brewMethod=<value> for espresso, filter, french-press, moka and cold-brew, one at a time.
- **Expected:** Status 200, ProductListDto, and every coffee returned lists that method in brewMethods. The ids are exactly the catalogue's coffees that list it.

### TC-TORRA-144 Unknown filter values are refused

- **Basis:** V10-PRODUCTS-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products with roast=burnt, then origin=Bahia, then brewMethod=aeropress.
- **Expected:** Each answers 400 with an error object that carries a code.

### TC-TORRA-145 A coffee by id

- **Basis:** V10-PRODUCTS-04
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products/sul-de-minas.
- **Expected:** Status 200, ProductDto, with the catalogue's values for Sul de Minas: Minas Gerais, Sul de Minas, MG, Sítio Água Limpa, Mundo Novo, Washed, light, notes Orange, Honey and Black tea, filter and cold-brew, score 85, harvest 2026, prices 1590 and 5650, stock 25 and image prod-sul-de-minas.svg.

### TC-TORRA-146 Odd ids are not found

- **Basis:** V10-PRODUCTS-04
- **Technique:** Error guessing
- **Tags:** @regression @api @p1 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. GET /torra/api/products/<id> for NOPE, 300 times the letter a, %00 and S%C3%A3o.
- **Expected:** NOPE, the 300-character id and S%C3%A3o answer 404 with the error code not_found. The %00 address is refused with 400 by the hosting platform before the app runs (as for the web route in TC-TORRA-060), so that one input asserts 400. No input answers a 5xx.

### TC-TORRA-147 Every image is served

- **Basis:** V10-PRODUCTS-05
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @products
- **Spec:** tests/api/products.spec.ts
- **Preconditions:** None.
- **Steps:** 1. GET /torra/img/prod-<id>.svg for each of the seven coffees.
- **Expected:** Status 200 and the content type image/svg+xml.
