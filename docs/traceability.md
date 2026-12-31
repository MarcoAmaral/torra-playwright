# Traceability matrix

Generated from docs/test-cases. Regenerate it with npm run trace:update.

| Basis | Case | Title | Technique | Tags | Spec |
| --- | --- | --- | --- | --- | --- |
| V10-SHELL-01 | TC-TORRA-001 | The site root redirects to Torra and the shell shows its landmarks | Use case | @smoke @e2e @p0 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-02 | TC-TORRA-002 | The release picker shows v1.0 and the cart is empty | Checklist-based | @smoke @e2e @p0 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-03 | TC-TORRA-003 | Navigation leads to each page | Use case | @regression @e2e @p1 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-04 | TC-TORRA-004 | The skip link moves focus to the main content | Use case | @regression @e2e @p2 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-05 | TC-TORRA-005 | The release picker offers the shipped releases | Decision table | @regression @e2e @p2 @automated @shell | tests/ui/shell.spec.ts |
| V10-SHELL-06 | TC-TORRA-006 | Closing the reset dialog sends nothing | State transition | @regression @e2e @p2 @automated @shell | tests/ui/reset.spec.ts |
| V10-SHELL-06 | TC-TORRA-007 | Reset sends one request and says so | State transition | @regression @e2e @p1 @automated @shell | tests/ui/reset.spec.ts |
| V10-SHELL-07 | TC-TORRA-008 | An unknown address shows the not-found page | Equivalence partitioning | @regression @e2e @p2 @automated @shell | tests/ui/not-found.spec.ts |
| V10-HOME-01 | TC-TORRA-020 | The home page leads to the shop | Use case | @smoke @e2e @p1 @automated @home | tests/ui/home.spec.ts |
| V10-HOME-02 | TC-TORRA-021 | The home page features four coffees | Equivalence partitioning | @regression @e2e @p2 @automated @home | tests/ui/home.spec.ts |
| V10-HOME-03 | TC-TORRA-022 | With reduced motion the hero shows the pouch image | Error guessing | @regression @e2e @p2 @automated @home | tests/ui/home.spec.ts |
| V10-HOME-01 | TC-TORRA-023 | The home page has the shop title | Equivalence partitioning | @regression @e2e @p3 @automated @home | tests/ui/home.spec.ts |
| V10-SHOP-01 | TC-TORRA-030 | The shop lists 24 coffees | Equivalence partitioning | @smoke @e2e @p0 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-031 | Each roast filter shows its coffees | Equivalence partitioning | @regression @e2e @p1 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-032 | Each origin filter shows its coffees | Equivalence partitioning | @regression @e2e @p1 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-033 | Each brew-method filter shows its coffees | Equivalence partitioning | @regression @e2e @p1 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-034 | A filter in the URL applies on load | Equivalence partitioning | @regression @e2e @p2 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-035 | Filters with no match say so | Decision table | @regression @e2e @p2 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-02 | TC-TORRA-036 | All clears a filter | State transition | @regression @e2e @p3 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-03 | TC-TORRA-037 | Stock labels around the low-stock limit | Boundary value analysis | @regression @e2e @p2 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-04 | TC-TORRA-038 | A card leads to its coffee | Use case | @smoke @e2e @p1 @automated @shop | tests/ui/shop.spec.ts |
| V10-SHOP-04 | TC-TORRA-039 | A card shows notes and the 250 g price | Equivalence partitioning | @regression @e2e @p2 @automated @shop | tests/ui/shop.spec.ts |
| V10-SANDBOX-06 | TC-TORRA-040 | A stale sandbox cookie is replaced | Error guessing | @regression @e2e @p2 @automated @shop | tests/ui/desktop-only/stale-sandbox.spec.ts |
| V10-COFFEE-01 | TC-TORRA-050 | The coffee page lists its specs | Equivalence partitioning | @regression @e2e @p1 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-02 | TC-TORRA-051 | The size picker changes the price | Decision table | @regression @e2e @p1 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-02 | TC-TORRA-052 | Every coffee's 1 kg price matches the catalogue | Equivalence partitioning | @regression @e2e @p1 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-01 | TC-TORRA-053 | A blend shows several farms | Equivalence partitioning | @regression @e2e @p2 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-03 | TC-TORRA-054 | Accented names show as written | Equivalence partitioning | @regression @e2e @p2 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-03 | TC-TORRA-055 | The coffee page has the coffee's title | Equivalence partitioning | @regression @e2e @p3 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-04 | TC-TORRA-056 | The pouch image loads | Error guessing | @regression @e2e @p2 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-05 | TC-TORRA-057 | Odd coffee ids show the not-found page | Error guessing | @regression @e2e @p1 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-01 | TC-TORRA-058 | All coffees goes back to the shop | Use case | @regression @e2e @p3 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-02 | TC-TORRA-059 | A sold-out coffee says so on its page | Equivalence partitioning | @regression @e2e @p2 @automated @coffee | tests/ui/coffee.spec.ts |
| V10-COFFEE-05 | TC-TORRA-060 | A null byte in a coffee address is answered 400 | Error guessing | @regression @api @p2 @automated @coffee | tests/api/coffee-address.spec.ts |
| V10-CONTACT-01 | TC-TORRA-070 | The form has labelled fields | Checklist-based | @smoke @e2e @p1 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-02 | TC-TORRA-071 | A valid message is sent | Use case | @smoke @e2e @p0 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-03 | TC-TORRA-072 | An empty form shows every error and sends nothing | Equivalence partitioning | @regression @e2e @p1 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-03 | TC-TORRA-073 | Whitespace-only fields count as empty | Equivalence partitioning | @regression @e2e @p2 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-03 | TC-TORRA-074 | Malformed emails are refused | Equivalence partitioning | @regression @e2e @p1 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-04 | TC-TORRA-075 | The message stops at 2000 characters | Boundary value analysis | @regression @e2e @p2 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-05 | TC-TORRA-076 | A double click sends one message | Error guessing | @regression @e2e @p1 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-03 | TC-TORRA-077 | An API error is shown and the form kept | Error guessing | @regression @integration @p2 @automated @contact | tests/ui/contact.spec.ts |
| V10-CONTACT-05 | TC-TORRA-078 | Send waits while the message is on its way | State transition | @regression @e2e @p3 @automated @contact | tests/ui/contact.spec.ts |
| V10-DOCS-01 | TC-TORRA-100 | The docs page links Swagger, OpenAPI and Postman | Checklist-based | @smoke @e2e @p1 @automated @docs | tests/ui/api-docs.spec.ts |
| V10-DOCS-02 | TC-TORRA-101 | The Postman download is a v2.1 collection | Use case | @regression @e2e @p2 @automated @docs | tests/ui/api-docs.spec.ts |
| V10-DOCS-03 | TC-TORRA-102 | The docs page explains sandbox, release, limit and reset | Checklist-based | @regression @e2e @p3 @automated @docs | tests/ui/api-docs.spec.ts |
| V10-DOCS-01 | TC-TORRA-103 | Swagger UI opens | Use case | @regression @e2e @p3 @automated @docs | tests/ui/api-docs.spec.ts |
| V10-PLATFORM-01 | TC-TORRA-110 | The health endpoint reports ok | Use case | @smoke @api @p0 @automated @platform | tests/api/health.spec.ts |
| V10-PLATFORM-02 | TC-TORRA-111 | The releases list names a shipped latest release | Use case | @smoke @api @p0 @automated @platform | tests/api/releases.spec.ts |
| V10-PLATFORM-03 | TC-TORRA-112 | v1.0 is shipped | Equivalence partitioning | @regression @api @p1 @automated @platform | tests/api/releases.spec.ts |
| V10-SANDBOX-01 | TC-TORRA-120 | A pool sandbox is clean and on v1.0 | Equivalence partitioning | @smoke @api @p0 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-SANDBOX-02 | TC-TORRA-121 | Changing the mode without the clean key is refused | Error guessing | @smoke @api @p0 @automated @sandbox | tests/api/sandbox-lifecycle.spec.ts |
| V10-SANDBOX-01 | TC-TORRA-122 | A pool sandbox matches the schema | Equivalence partitioning | @regression @api @p2 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-SANDBOX-03, V10-SANDBOX-07 | TC-TORRA-123 | A sandbox through its lifecycle | State transition | @regression @api @p1 @automated @sandbox | tests/api/sandbox-lifecycle.spec.ts |
| V10-SANDBOX-04 | TC-TORRA-125 | The header wins over the cookie | Decision table | @regression @api @p2 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-SANDBOX-05 | TC-TORRA-126 | Unknown sandbox ids are refused | Equivalence partitioning | @regression @api @p2 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-SANDBOX-05 | TC-TORRA-127 | The catalogue needs a sandbox | Equivalence partitioning | @regression @api @p2 @automated @sandbox | tests/api/sandbox.spec.ts |
| V10-PRODUCTS-01 | TC-TORRA-140 | The catalogue lists 24 coffees | Equivalence partitioning | @smoke @api @p0 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-02 | TC-TORRA-141 | Each roast filter returns its coffees | Equivalence partitioning | @regression @api @p1 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-02 | TC-TORRA-142 | Each origin filter returns its coffees | Equivalence partitioning | @regression @api @p1 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-02 | TC-TORRA-143 | Each brew-method filter returns its coffees | Equivalence partitioning | @regression @api @p1 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-03 | TC-TORRA-144 | Unknown filter values are refused | Equivalence partitioning | @regression @api @p2 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-04 | TC-TORRA-145 | A coffee by id | Equivalence partitioning | @regression @api @p1 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-04 | TC-TORRA-146 | Odd ids are not found | Error guessing | @regression @api @p1 @automated @products | tests/api/products.spec.ts |
| V10-PRODUCTS-05 | TC-TORRA-147 | Every image is served | Equivalence partitioning | @regression @api @p2 @automated @products | tests/api/products.spec.ts |
| V10-CONTACTAPI-01 | TC-TORRA-170 | A valid message is received | Equivalence partitioning | @smoke @api @p0 @automated @contact | tests/api/contact.spec.ts |
| V10-CONTACTAPI-02 | TC-TORRA-171 | Each missing field is refused | Equivalence partitioning | @regression @api @p1 @automated @contact | tests/api/contact.spec.ts |
| V10-CONTACTAPI-02 | TC-TORRA-172 | Blank fields are refused | Equivalence partitioning | @regression @api @p2 @automated @contact | tests/api/contact.spec.ts |
| V10-CONTACTAPI-03 | TC-TORRA-173 | Field lengths at the limit and one past it | Boundary value analysis | @regression @api @p1 @automated @contact | tests/api/contact.spec.ts |
| V10-CONTACTAPI-04 | TC-TORRA-174 | Malformed emails are refused | Equivalence partitioning | @regression @api @p1 @automated @contact | tests/api/contact.spec.ts |
| V10-CONTACTAPI-01 | TC-TORRA-175 | A message without a sandbox is refused | Equivalence partitioning | @regression @api @p2 @automated @contact | tests/api/contact.spec.ts |
| V10-LIMIT-01 | TC-TORRA-200 | The 61st request in a minute is refused | Boundary value analysis | @regression @api @p1 @deferred @sandbox @slow | tests/api/rate-limit.spec.ts |
| V10-A11Y-01 | TC-TORRA-210 | The home page has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-211 | The shop has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-212 | A coffee page has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-213 | The contact page has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-214 | The contact page with errors shown has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-215 | The API docs have no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-216 | The not-found page has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-01 | TC-TORRA-217 | The reset dialog open has no axe violations | Checklist-based | @regression @e2e @p1 @automated @a11y | tests/a11y/pages.spec.ts |
| V10-A11Y-02 | TC-TORRA-220 | The header is in tab order | Use case | @regression @e2e @p2 @automated @a11y | tests/a11y/keyboard.spec.ts |
| V10-A11Y-02 | TC-TORRA-221 | The contact form works by keyboard alone | Use case | @regression @e2e @p1 @automated @a11y | tests/a11y/keyboard.spec.ts |
| V10-A11Y-02 | TC-TORRA-222 | The reset dialog opens and closes by keyboard | State transition | @regression @e2e @p2 @automated @a11y | tests/a11y/keyboard.spec.ts |
| V10-A11Y-02 | TC-TORRA-223 | A shop filter is chosen by keyboard | Use case | @regression @e2e @p2 @automated @a11y | tests/a11y/keyboard.spec.ts |
| V10-VISUAL-01 | TC-TORRA-240 | The home page looks as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-VISUAL-01 | TC-TORRA-241 | The shop looks as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-VISUAL-01 | TC-TORRA-242 | A coffee page looks as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-VISUAL-01 | TC-TORRA-243 | The contact page looks as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-VISUAL-01 | TC-TORRA-244 | The API docs look as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-VISUAL-01 | TC-TORRA-245 | The not-found page looks as approved | Equivalence partitioning | @regression @e2e @p2 @automated @visual | tests/visual/pages.spec.ts |
| V10-POSTMAN-01 | TC-TORRA-260 | Health answers ok in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-261 | Releases lists v1.0 as shipped in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-262 | Sandbox get returns release v1.0 in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01, V10-SANDBOX-07 | TC-TORRA-263 | Sandbox update without the clean key keeps release v1.0 and leaves clean mode in the collection | State transition | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-264 | Products list has 24 coffees in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-265 | Product get returns Sul de Minas with its prices in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-266 | Contact send returns a receipt in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-267 | Sandbox create returns a standard sandbox on the latest release in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-268 | Sandbox reset returns release v1.0 in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-269 | Deal get is not in release v1.0 in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
| V10-POSTMAN-01 | TC-TORRA-270 | Product suggestions are not in release v1.0 in the collection | Equivalence partitioning | @regression @api @p2 @automated @postman | postman/torra.postman_collection.json |
