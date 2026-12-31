# 14 GRN Acknowledge (Inventory > GRN Acknowledge)

Nothing is confirmed live: the source is older than the deployed build. Folder `Common_Inventory/Pharmacy/`. `cs:N` = GRNAckByDept.aspx.cs; `aspx:N` = GRNAckByDept.aspx.

## Files
`GRNAckByDept.aspx` + .cs. No V26 copy found.

## Purpose
Accounts/finance acknowledges or rejects GRNs sent from stores [manual 14].

## Preconditions and setup flags
Manual: change store to the finance/account store first. GRNs must have been sent (screen 13). Flag `IsvisibleledegerinGRNack` (spelled so) shows the ledger combo and column [cs:38-51].

## Fields
Department ddlDept; Request No ddlRequestNo; Reference txtReference (read-only); Remarks by Store txtRemarksbyStore (read-only); Supplier ddlSupplierName; Ledger ddltally (flag); Filter ddlfilter; From/To txtFromDate/txtToDate; per row txtRemarksByGrid and ddlPaymentStatus.
Grid `gvResultFinal` columns: 0 tick, GRNNo, GRNDate, SupplierNo, SupplierName, ChallanNo, ChallanDate, BillNo, BillDate, NetAmount, Remarks, PaymentStatus, GRNStatus, 13 TallyLedger.

## Buttons and actions
| Button | ID | Effect | Confirm |
|---|---|---|---|
| Filter / Clear Filter | btnSearch / btnClearSearch | `uspGetGRNforACK` | - |
| Acknowledge | btnAck | `uspSaveAckStatus` [cs:175] | `Do you want to Acknowledge?` [aspx:60] |
| UnAcknowledge | btnUnAck | `uspSaveUnAckRemark` [cs:154] | `Do you want to UnAcknowledge?` [aspx:61] |
| ExportToExcel | btnExportToExcel | download | - |

## Popups
None found.

## Rules and messages
`No data found!` [cs:86]; `Please Select one GRN at a Time !` (flag on) [cs:337]; `Please Select ledger !` [cs:344]; `Please Select GRN !` [cs:366, 422]; other results are procedure text [cs:353, 408].

## Status lifecycle
Sent -> Acknowledged, or UnAcknowledged (with remark) -> resent from screen 13.

## Effect on stock/money
No stock change; may post to a ledger when the flag is on (procedure not available).

## Version 26 differences
None found (no V26 file).

## Test ideas
| # | Title | Steps | Expected | Creates data? | Priority |
|---|---|---|---|---|---|
|1|Acknowledge|Filter, tick, Acknowledge, confirm|status acknowledged|yes|P1|
|2|UnAcknowledge with remark|tick, remark, UnAcknowledge|appears in resend popup|yes|P1|
|3|No tick|either button|`Please Select GRN !`|no|P2|
|4|Ledger rules|flag on: two ticks; no ledger|messages|no|P2|
|5|UnAcknowledge without remark|tick, button|check whether a remark is demanded|yes|P2|
|6|Export empty|no data|`No data found!`|no|P3|

## Suspected code defects
1. No remark requirement found for UnAcknowledge [cs:378-410].
2. The flag is spelled `IsvisibleledegerinGRNack` in code [cs:38-48]; setup must use the same spelling.

## Not verified / unknown
Ledger posting, permissions, filter values of ddlfilter.
