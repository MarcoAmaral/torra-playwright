# API docs page cases

### TC-TORRA-100 The docs page links Swagger, OpenAPI and Postman

- **Basis:** V10-DOCS-01
- **Technique:** Checklist-based
- **Tags:** @smoke @e2e @p1 @automated @docs
- **Spec:** tests/ui/api-docs.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/api-docs.
- **Expected:** The API docs heading and three links: Open Swagger UI to /torra/api/docs, OpenAPI document (JSON) to /torra/api/openapi.json, and Download the Postman collection to /torra/api/postman-collection.json, the last with a download attribute.

### TC-TORRA-101 The Postman download is a v2.1 collection

- **Basis:** V10-DOCS-02
- **Technique:** Use case
- **Tags:** @regression @e2e @p2 @automated @docs
- **Spec:** tests/ui/api-docs.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/api-docs. 2. Choose Download the Postman collection.
- **Expected:** The downloaded file is JSON whose info.name is Torra API and whose info.schema is https://schema.getpostman.com/json/collection/v2.1.0/collection.json.

### TC-TORRA-102 The docs page explains sandbox, release, limit and reset

- **Basis:** V10-DOCS-03
- **Technique:** Checklist-based
- **Tags:** @regression @e2e @p3 @automated @docs
- **Spec:** tests/ui/api-docs.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/api-docs.
- **Expected:** Four section headings: Your sandbox, Release, Rate limit and Start over.

### TC-TORRA-103 Swagger UI opens

- **Basis:** V10-DOCS-01
- **Technique:** Use case
- **Tags:** @regression @e2e @p3 @automated @docs
- **Spec:** tests/ui/api-docs.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/api-docs. 2. Choose Open Swagger UI.
- **Expected:** The address is /torra/api/docs and the page shows the API title, Torra API.
