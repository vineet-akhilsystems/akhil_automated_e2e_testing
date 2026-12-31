Automate and run the Miracle HIS inventory **Purchase flow** end to end in our Test Studio.

**Sources, in order of trust**
1. The live application (http://10.0.7.7:847, test server). If it differs from a document, report the difference.
2. The user manual `~/Downloads/vineet_test.pdf` ("User Manual - Inventory", Sept 2026), chapters 4 and 7.
3. `Testing Design/FLOW.md` and `Testing Design/video-notes/`.

**Already done:** INV-001 (PO Requisition: Save, find in Search, reopen) passes. Build on `tests/miracle/inventory/`.

**Flow to automate, one case per step, each using the previous step's document number**
1. PO Requisition: Save
2. PO Requisition: Post
3. PO Requisition Status: Approve
4. PO From Requisition: Generate PO
5. Purchase Order: add rate, Save
6. Verify, then Authorize
7. GRN against the PO: batch, expiry, quantity, MRP, challan and bill details, Save
8. Post GRN

**Checks**
- Note the item's stock before step 1. It must be unchanged after GRN Save and higher by the received quantity after Post GRN.
- Each step shows its success message, and the document reopens with the same item and quantity.
- The manual shows a password prompt on PO Save, GRN Save and GRN Post. Handle it where it appears and record where it does not.

**Negative cases, after the happy path passes**
- GRN against a PO that is not yet authorised.
- Rate higher than MRP.
- Each mandatory field left empty.
The manual gives no error messages for these, so record what the application does and ask before calling it a defect.

**Rules**
- Posting on this test server is allowed. Mark every record "Agent Testing".
- A missing control or message is a FAIL, never a skipped step.
- Finish with one PDF: each step, PASS/FAIL/not run, document numbers and screenshots.
