# Miracle Inventory: what a tester must know
One document per screen is in `input/screens/` (repo: `qa/miracle/inventory/screens/`). Open only the screens you need.
They are written from source (older than the deployed build), the user manual and walkthrough videos. Treat anything not listed under "Seen live" as unverified.

## Seen live on the test server (build 21.26.11.01, Version 26, 2026-12-30)
- Version 26 top menu opens a blank `Default.aspx` (checked with PO Requisition). Menu spells "Requisition" as shown in the manual.
- PO Requisition V26: Save fails with "Object reference not set to an instance of an object"; grid has no Quantity column.
- PO Requisition V26: opening a posted requisition shows "Specified argument was out of the range of valid values. Parameter name: index" and Edit/Delete stay visible.
- PO Requisition V26: an unknown number typed in Indent No + Enter shows no message.
- PO Requisition V26: item selected but not added, then Save, says "Item not defined !" (code intends "Item not added in List !").
- Purchase Order V26: Save fails with the same Object reference error; grid has no requisition number. So verify, authorise and GRN cannot follow on Version 26.
- Classic PO Requisition (opened by address): save, post and approve work.
- PO Indent Approval: typing a number and pressing Filter can say "PO Indent not found..." for a document that exists.
- The "All Module" overlay opens over Change Store after a few seconds; close it with its top arrow.
- PO Requisition pages can take over 20 seconds.

## How to test this module safely
- Test server only. Change no server setting. Put "Agent Testing" in remarks of every record.
- Post, approve, authorise or return only records the test itself created. Never delete or cancel existing records.
- Prefer rejection tests (they create nothing). A lost connection means BLOCKED, never FAIL.
- Every screen needs a chosen store (Central Store). Each test signs in for itself.
- After choosing from a Telerik dropdown, wait for the postback before typing, or the text is wiped.

## Risk order
1. Version 26 Save paths that read grid controls missing from the V26 page (requisition confirmed; suspected in Opening/Adjustment, Work Order, Supplier Return, Modify Batch Details).
2. Quantity and money limits: approval above requested, issue above stock, expired batches, MRP below rate.
3. Status locks: posted, approved, cancelled documents must be read-only.
4. Duplicate save, duplicate item, duplicate supplier names.

## Screen documents
- `3-main-screen-navigation.md`
- `4.1-returnable-item-part.md`
- `4.2-purchase-order.md`
- `4.3-grn.md`
- `4.4-po-from-requisition.md`
- `4.5-supplier-return.md`
- `4.6-quotation-comparison.md`
- `4.6-quotation-entry.md`
- `4.6-quotation-final-rate-entry.md`
- `4.6-request-for-quotation.md`
- `4.7-work-order.md`
- `4.8-opening-balance-adjustment.md`
- `5.1-department-issue.md`
- `5.2-department-issue-from-requisition.md`
- `5.3-department-return.md`
- `5.4-receipt-from-store.md`
- `5.5-department-consumption.md`
- `6.1-ipd-issue.md`
- `6.2-ipd-return.md`
- `6.3-op-sale.md`
- `6.4-op-return.md`
- `6.5-op-return-direct.md`
- `6.6-bill-settlement.md`
- `6.7-op-return-approval.md`
- `6.8-op-return-approval-acknowledge.md`
- `7.1-po-requisition-rol.md`
- `7.2-po-requisition.md`
- `7.3-po-requisition-status.md`
- `7.4-department-requisition-rol.md`
- `7.5-department-requisition.md`
- `7.6-department-requisition-status.md`
- `8.1-substitute-items.md`
- `8.2-item-wise-stock.md`
- `8.3-modify-batch-details.md`
- `8.4-item-reorder-level.md`
- `9.1-consignment-indent-acknowledge.md`
- `9.2-consignment-receiving.md`
- `9.3-raise-po-grn.md`
- `9.4-consignment-return.md`
- `10-intimation.md`
- `11-dashboard.md`
- `12-change-store.md`
- `13-grn-to-accounts.md`
- `14-grn-acknowledge.md`
- `15-store-wise-supplier.md`
- `16-change-facility.md`
- `17-pharmacy-dispense.md`
- `18-pharmacy-dispense-qms.md`
- `19-discharge-dashboard.md`
- `99-other-screens.md`
