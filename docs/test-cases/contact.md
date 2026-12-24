# Contact page cases

### TC-TORRA-070 The form has labelled fields

- **Basis:** V10-CONTACT-01
- **Technique:** Checklist-based
- **Tags:** @smoke @e2e @p1 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact.
- **Expected:** The Contact the roastery heading, four fields labelled Name, Email, Subject and Message, the hint "Up to 2000 characters." and a Send message button.

### TC-TORRA-071 A valid message is sent

- **Basis:** V10-CONTACT-02
- **Technique:** Use case
- **Tags:** @smoke @e2e @p0 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Fill in Name Ana Souza, Email ana@example.com, Subject Wholesale, Message "Do you sell 5 kg bags?". 3. Choose Send message.
- **Expected:** The status reads "Thanks, Ana Souza. Your message is in." and every field is empty.

### TC-TORRA-072 An empty form shows every error and sends nothing

- **Basis:** V10-CONTACT-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Choose Send message with every field empty.
- **Expected:** The four errors (Enter your name, Enter an email like name@example.com, Enter a subject, Enter a message) show, each linked to its field by aria-describedby; focus is on Name; no POST /torra/api/contact is made.

### TC-TORRA-073 Whitespace-only fields count as empty

- **Basis:** V10-CONTACT-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p2 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Type three spaces in each field. 3. Choose Send message.
- **Expected:** The same four errors as an empty form show, and no POST /torra/api/contact is made.

### TC-TORRA-074 Malformed emails are refused

- **Basis:** V10-CONTACT-03
- **Technique:** Equivalence partitioning
- **Tags:** @regression @e2e @p1 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Fill in a valid message, but with the Email ana, ana@ or @example.com. 3. Choose Send message.
- **Expected:** "Enter an email like name@example.com" shows for each of the three emails, and no POST /torra/api/contact is made.

### TC-TORRA-075 The message stops at 2000 characters

- **Basis:** V10-CONTACT-04
- **Technique:** Boundary value analysis
- **Tags:** @regression @e2e @p2 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Fill Message with 1999 characters. 3. Type one more character. 4. Type one more character.
- **Expected:** After step 3 Message holds 2000 characters. After step 4 it still holds exactly those 2000 characters.

### TC-TORRA-076 A double click sends one message

- **Basis:** V10-CONTACT-05
- **Technique:** Error guessing
- **Tags:** @regression @e2e @p1 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Open /torra/contact. 2. Fill in Name Ana Souza, Email ana@example.com, Subject Wholesale, Message "Do you sell 5 kg bags?". 3. Double-click Send message.
- **Expected:** The success status shows, and exactly one POST /torra/api/contact was made.

### TC-TORRA-077 An API error is shown and the form kept

- **Basis:** V10-CONTACT-03
- **Technique:** Error guessing
- **Tags:** @regression @integration @p2 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox. The API response is faked with page.route.
- **Steps:** 1. Answer POST /torra/api/contact with 400 and the error validation_failed, "Subject is too long.". 2. Open /torra/contact. 3. Fill in Name Ana Souza, Email ana@example.com, Subject Wholesale, Message "Do you sell 5 kg bags?". 4. Choose Send message.
- **Expected:** "Subject is too long." shows, and the four fields keep their values. The response is faked, so this case checks the form, not the API.

### TC-TORRA-078 Send waits while the message is on its way

- **Basis:** V10-CONTACT-05
- **Technique:** State transition
- **Tags:** @regression @e2e @p3 @automated @contact
- **Spec:** tests/ui/contact.spec.ts
- **Preconditions:** A clean v1.0 sandbox.
- **Steps:** 1. Hold POST /torra/api/contact. 2. Open /torra/contact. 3. Fill in Name Ana Souza, Email ana@example.com, Subject Wholesale, Message "Do you sell 5 kg bags?". 4. Choose Send message. 5. Release the request.
- **Expected:** While held, the button reads "Sending…" and is disabled. After release, the success status shows.
