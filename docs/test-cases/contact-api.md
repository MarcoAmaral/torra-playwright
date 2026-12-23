# Contact API cases

### TC-TORRA-170 A valid message is received

- **Basis:** V10-CONTACTAPI-01
- **Technique:** Equivalence partitioning
- **Tags:** @smoke @api @p0 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. POST /torra/api/contact with name Ana Souza, email ana@example.com, subject Wholesale and message "Do you sell 5 kg bags?".
- **Expected:** Status 201 and a body matching ContactReceiptDto.

### TC-TORRA-171 Each missing field is refused

- **Basis:** V10-CONTACTAPI-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. POST /torra/api/contact with a valid body that lacks one of name, email, subject or message, one at a time.
- **Expected:** Status 400 each time.

### TC-TORRA-172 Blank fields are refused

- **Basis:** V10-CONTACTAPI-02
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. POST /torra/api/contact with a valid body in which one of name, email, subject or message is three spaces, one at a time.
- **Expected:** Status 400 each time.

### TC-TORRA-173 Field lengths at the limit and one past it

- **Basis:** V10-CONTACTAPI-03
- **Technique:** Boundary value analysis
- **Tags:** @regression @api @p1 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. POST /torra/api/contact with a valid body in which one field has its limit or one more: name 100 and 101, email 254 and 255, subject 150 and 151, message 2000 and 2001 characters. The 254- and 255-character emails are built as ana@ plus domain labels of at most 63 characters, ending in .com.
- **Expected:** The limit answers 201; one past it answers 400.

### TC-TORRA-174 Malformed emails are refused

- **Basis:** V10-CONTACTAPI-04
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p1 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. POST /torra/api/contact with a valid body but the email ana, ana@ or @example.com, one at a time.
- **Expected:** Status 400 each time.

### TC-TORRA-175 A message without a sandbox is refused

- **Basis:** V10-CONTACTAPI-01
- **Technique:** Equivalence partitioning
- **Tags:** @regression @api @p2 @automated @contact
- **Spec:** tests/api/contact.spec.ts
- **Preconditions:** A request context with no sandbox header or cookie.
- **Steps:** 1. POST /torra/api/contact with a valid body.
- **Expected:** Status 401 and the error code sandbox_required.
