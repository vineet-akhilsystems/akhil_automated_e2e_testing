# PO Indent and Dept Indent (video times m:ss)

Source: frames only, from the walkthrough recording (all 43 sheets read). The transcript was not usable (one phrase looped), so nothing here comes from speech. Lines marked INFERRED are not directly visible.

## Actors and setup
- Admin does every step, including all approvals. Real role separation is not shown.
- Central Drug Store IP buys and requests; Central Drug Store OPD issues.
- 0:00 Indent Approval Setup (`/Pharmacy/Indent/IndentApprovalSetup.aspx`): Store, "Approve For All Employee", assigned employee list, Save. Nothing was saved.
- Test data (INFERRED): access to both stores, PO verify and authorize rights, a supplier, stockable items with stock in the issuing store.

## Paths under /Pharmacy/ (open by menu; menus spell it "Requistion")
- PO: `Indent/POIndent.aspx`, `Indent/IndentApproval.aspx`, `Indent/POFromIndent.aspx`, `PurchaseOrder/PurchaseOrder.aspx`, `GRN/grn.aspx`
- Dept: `Indent/DEPIndent.aspx`, `Indent/DEPIndentSearch.aspx`, `Indent/DEPIndentApprovalList.aspx`, `SaleIssue/DepartmentIssueSaleReturn.aspx`, `ReceiptFromStore.aspx`

## Flow
1. 1:25 Change Store > IP store > Proceed.
2. 1:45 Requisition And Approval > PO Requisition. Search item with `%%%`, pick from grid. Indent Remarks*, Quantity 10, Add Item. Second item, quantity 20.
3. 3:50 Save > "Are You Sure That You Want To Save" > OK > "Record saved with PO Indent No: POICDS26/79".
4. 4:30 Search > Select > Post > "Indent Posted Succeeded !".
5. 5:15 PO Requisition Status > Search > Select > tick all > Approve. Rows turn green.
6. 7:10 Purchase > PO From Requisition > Search > tick > GO For Po Indent > tick all > Generate PO > "Are you sure, You want to Generate PO?" > "Please select supplier!" > choose Supplier Name* > Generate PO.
7. 8:25 Item link > Rate*, MRP, Delivery Date* (10 and 50, then 5 and 66) > save popup.
8. 9:35 Save > "Are You Sure That You Want To Save ?" > "Record Saved... PO No : POCDS26/475" > "Do you want to print?"
9. 10:35 Search > Select ("PO Unauthorized") > Verify ("PO Verification Succeeded !") > Authorized ("Authorized Succeeded !").
10. 11:20 Purchase > GRN > PO No. > Go > per line: Batch icon, Batch No, Expiry, Proceed (Alt+S). Line 1 charges: Discount 5%, IGST 18%.
11. 12:45 Delivery Order Number*, Challan Date*, Invoice Number*, Bill Date*, Bill Amount*, Gate Entry No.*, Received By*, Remarks*. GRN Date and Supplier are prefilled.
12. 13:10 Save > "Record Saved with GRN No: GRNCDS26/338". 14:00 Post GRN > "(GRN POSTED ON DATE: 01/12/2026)".
13. 15:05 Dept Requisition: To Facility*, To Department* = OPD, item, quantity 5, Add Item, Remarks > Save > "Record Saved... Indent No : DINCDS26/8" > Search, reopen > Post > "Indent Posted !".
14. 17:00 Dept Requisition Status > Select > Approved Quantity 5, Approval Status Approved (or Rejected) > Save > "Record Updated... Indent No: DINCDS26/8".
15. 18:45 Change Store to OPD > Issue And Receipt > Dept. Issue From Requisition > tick > Raise Dep. Issue > Raise Department Issue > "Record Saved. Department Issue No.- DIODS26/83".
16. 19:55 Department Issue > binoculars > Select > Post > "Record Post Department Issue No.- DIODS26/83".
17. 20:45 Change Store to IP > Receipt From Store > Receipt Details > Acknowledge > pending list shows "No Record Found."

## Statuses
- PO indent: Open/Un-Approved > Post > Approved.
- PO: Unauthorized > verified > Authorized.
- GRN: OPEN > posted.
- Dept indent: OPEN/Pending > Post > Approved.
- Issue: label stays OPEN after posting.

## Numbers
POI, PO, GRN, DIN, DI prefixes, then store code (CDS/ODS), year 26, /serial (pattern INFERRED).

## Calculations seen on screen
- 10 x 10 = 100, less 5% = 95, plus 18% IGST 17.10 = 112.10.
- 20 x 5 = 100, plus 18 = 118. PO total 230.10; GRN rounds off -0.10 to 230.00.
- Issue: 5 x 38.94 = 194.70.

## Possible defects (confirm before asserting)
- Dept approval Total MRP goes from 775 to 1550 after save.
- Item MRP is 155 on the indent and 55 on the receipt (may be batch MRP).
- GRN "Total Exclusive Amount" shows 200 although the discounted value is 195.
- The PO print window stayed blank.

## For automation (INFERRED)
Handle native confirm dialogs. "Do you want to print?" is an in-page button prompt. Wait for item grids to load. Capture generated numbers. Match grid rows by item name, not order.

## Not shown
Business rules, approval levels and roles, where the 5% discount was entered, whether Verify is mandatory, which popup save button was used, receipt row selection, the Acknowledge message, negative and partial paths.
