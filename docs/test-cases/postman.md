# Postman cases

The collection in postman/ is Torra's own, with sample values and one test per request. Each request is its own case. The
collection's first script gives every request the sandbox in `sandboxId` (it creates one when that is empty), and
`npm run postman` runs it with Newman.

### TC-TORRA-260 Health answers ok in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox, or none: health needs no sandbox.
- **Steps:** 1. GET /torra/api/health.
- **Expected:** Status 200 and the status ok.

### TC-TORRA-261 Releases lists v1.0 as shipped in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/releases.
- **Expected:** Status 200 and v1.0 listed with shipped true.

### TC-TORRA-262 Sandbox get returns release v1.0 in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/sandbox with the sandbox.
- **Expected:** Status 200 and release v1.0.

### TC-TORRA-263 Sandbox update without the clean key keeps release v1.0 and leaves clean mode in the collection

- **Basis:** V10-POSTMAN-01, V10-SANDBOX-07
- **Technique:** State transition
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId. The later requests (create, reset) do not depend on the mode.
- **Steps:** 1. GET /torra/api/sandbox to read the mode. 2. PATCH /torra/api/sandbox with {"release":"v1.0"} and no clean key.
- **Expected:** Step 1 returns clean mode. Step 2: status 200, release v1.0, standard mode.

### TC-TORRA-264 Products list has 24 coffees in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/products with no filter.
- **Expected:** Status 200 and 24 products.

### TC-TORRA-265 Product get returns Sul de Minas with its prices in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/products/sul-de-minas.
- **Expected:** Status 200, the name Sul de Minas and prices 1590 (250g) and 5650 (1kg), in US cents.

### TC-TORRA-266 Contact send returns a receipt in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. POST /torra/api/contact with {"name":"Ana Souza","email":"ana@example.com","subject":"Wholesale","message":"Do you sell 5 kg bags?"}.
- **Expected:** Status 201 and a body with an id and a createdAt.

### TC-TORRA-267 Sandbox create returns a standard sandbox on the latest release in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. POST /torra/api/sandbox with no X-Torra-Sandbox header. The collection leaves the header off this request, so it makes its own sandbox and does not replace the one in use.
- **Expected:** Status 201, mode standard, on the release GET /torra/api/releases names as latest. Nothing is stored: later requests keep using the sandbox in sandboxId.

### TC-TORRA-268 Sandbox reset returns release v1.0 in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. POST /torra/api/sandbox/reset with the sandbox.
- **Expected:** Status 200 and release v1.0.

### TC-TORRA-269 Deal get is not in release v1.0 in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/deal with the sandbox.
- **Expected:** Status 404, the code not_in_release and the message "Deal of the day arrives in v1.1."

### TC-TORRA-270 Product suggestions are not in release v1.0 in the collection

- **Basis:** V10-POSTMAN-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @postman
- **Spec:** postman/torra.postman_collection.json
- **Preconditions:** A clean v1.0 sandbox in sandboxId.
- **Steps:** 1. GET /torra/api/products/suggestions?q=sul with the sandbox.
- **Expected:** Status 404, the code not_in_release and the message "Search suggestions arrives in v1.1."
