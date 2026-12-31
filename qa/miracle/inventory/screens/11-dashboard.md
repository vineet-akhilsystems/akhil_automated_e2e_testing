# 11. Dashboard: Open Transactions, and Pharmacy Dashboard (menu: Inventory landing after Change Store; Pharmacy Dashboard menu path not found)

Source is older than the deployed build; nothing here is confirmed live.

## Files (classic and V26)
A: `Pharmacy/Transaction/OpenTransactions.aspx`, `OpenTransactionsV26.aspx`, `OpenTransactions.aspx.cs` (OT).
B: `MisDashboard/PharmacyDashboard.aspx(.cs)` (PD), no V26.
`Pharmacy/IPTAT_Dashboard.aspx(+V26)` is also titled "Pharmacy Dashboard" (listed in 99).

## Purpose
A: list unfinished documents, expiring stock, expiring quotations, POs near auto-close [manual] [code]. B: pharmacy counts with SSRS drill-down [code].

## Preconditions and setup flags
- A: store selected. Flags: `MainStore` (default 10001; that store sees all stores), `IsAllowMultipalStoreOpenTransaction` (Store filter), `AllowExpiryItemRTVFromOpenTransaction_ApolloDhaka`, `IsShowPOToBeClosedAutomatically`, `OPSaleFollowUpDays`; intimation users see Pharmacy Clearance [code OT:38-109].
- B: report server configured.

## Fields (A)
| label | control ID | type | default |
|---|---|---|---|
| Transaction Type | ddlTransactionType | All, GRN, DEPT ISSUE, DEPT RETURN, DEPT RECEIVE, DEPT CONSUMPTION, STOCK OPENING, STOCK ADJUSTMENT, IPD ISSUE, IPD RETURN, SUPLIER RETURN, PO FROM REQUISITION, DEPT INDENT | All |
| Store | RCBStore | combo, only by flag | All |

## Buttons and actions (A)
| button | ID | effect |
|---|---|---|
| Filter | btnFilter | reload grids |
| Pharmacy Clearance (n) | btnPendingPharmacyClearance | to Intimation `?PT=PHR` |
| Follow up Count (n) | btnFollowupcount | to OPSaleFollowup |
| Supplier Return | btnSupplierReturn | ticked expiry batches to `ReturnToSupplier.aspx?ExpiryRTV=Y` |
| row click | gvItem | opens the document (only rows of the login store) |

Grids: gvItem (10 per page: Document Type/No/Date, Supplier, Encoded By/Date, Store, Facility, Indent No/By/Date, UHID, Patient, Bed, Ward; column 9 hidden). Legend "Discharge IPD Return" (grey/pink marking) [OT:261-267]. "Expiry Item Next 90 Days" (All checkbox). "Quotation Expiry Next 90 Days". "PO to be Closed Automatically". No confirm dialogs.

Row targets [OT:218-282]: GRN/CONSIGNMENT GRN > grn.aspx; SUPLIER RETURN > ReturnToSupplier; DEPT ISSUE/RETURN > DepartmentIssueSaleReturn; DEPT RECEIVE > ReceiptFromStore; DEPT CONSUMPTION > DepartmenConsumption; STOCK OPENING/ADJUSTMENT > OpeningAndAdjustment; IPD RETURN > IPDItemReturn; PO AUTHORIZATION > PurchaseOrder; PO FROM REQUISITION > POFromIndent; DEPT INDENT > DEPIndentSearch.

## Pharmacy Dashboard (B)
- Header "MIS Dashboard", or "Pharmacy Dashboard" with `?From=B` [PD:29-31].
- gvPharmacy: Description, OPEN, CLOSED, CANCEL, TOTAL. gvVolumes: Description, Today (link), MTD PY, MTD, YTD PY, YTD; graph icon; show/hide arrow (hidden for From=B) [aspx].
- Clicking a Today value renders the SSRS report named by the row; row is highlighted [PD:219-243].

## Popups
RadWindow graph/report popups (B).

## Rules and messages
- "Please Select Items For Supplier Return" [OT:398]
- "Error: <exception>" [OT:354,431; PD:72,255,535]

## Status lifecycle / Effect on stock or money
Read-only. Supplier Return only carries the selection to 4.5.

## Version 26 differences
Server controls read by the code all exist; V26 adds accordion panels (collapseTwo/Three), so lower grids may need expanding. Same column counts (18, 10, 9, 8), so `Cells[1]`, `[2]`, `[9]` indexes still match.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Open GRN listed|Save unposted GRN, view dashboard|Row present, click opens it|yes|P1|
|2|Filter by type|Choose GRN, Filter|Only GRN|no|P1|
|3|Filter by store|Main store, choose store, Filter|Only that store (code says no)|no|P1|
|4|Paging|Page 2|Rows change, filters kept|no|P2|
|5|Other-store row|Click|Nothing happens|no|P2|
|6|Expiry return|Tick batch, Supplier Return|Return screen prefilled|no|P1|
|7|Nothing ticked|Supplier Return|Message|no|P2|
|8|Pharmacy Clearance count|Compare with Intimation list|Equal|no|P2|
|9|Pharmacy dashboard drill-down|Click Today value|Report renders|no|P2|

## Suspected code defects
- Store filter builds a filtered table but binds the unfiltered one [OT:163-175].
- `IsAllowMultipalStoreTransactionBasedOnGroupTagging` is a static field [OT:21].
- Empty-state redirect goes to classic Default even for V26 [OT:158].
- Supplier Return is hidden only when the flag row exists and is not Y; missing row leaves it visible [OT:58-64].

## Not verified / unknown
Which statuses count as "open"; report contents; menu entry for the Pharmacy Dashboard.
