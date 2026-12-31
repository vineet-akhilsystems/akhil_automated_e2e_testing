# 13 GRN to Accounts (Inventory > GRN to Accounts; page header "GRN For Accounts")

Nothing is confirmed live: the source is older than the deployed build. Folder `Common_Inventory/Pharmacy/`. `cs:N` = GRNforAccounts.aspx.cs.

## Files
`GRNforAccounts.aspx` + .cs; popups `GRNforAccountsSearch.aspx`, `UnAcknowledgeGRN.aspx`. No V26 copy found.

## Purpose
Send GRNs from a store to the accounts location with a department and remark [manual 13].

## Preconditions and setup flags
Store selected (else `ChangeStore.aspx?Mpg=P335`) [cs:27]; GRNs for that store; at least one target department (`uspGetDeptAck`) [cs:86].

## Fields
| Label | ID | Type | Required | Limits / default |
|---|---|---|---|---|
| Request No | txtRequestNo (+ Go, Search link) | text | no | 20 |
| Location From | txtLocationFrom | read-only | - | current store |
| Location To | ddlLocationTo | combo | yes | |
| Reference | txtReference | text | no | |
| From / To date | txtFromDate / txtToDate | date | yes | today; max today [cs:354-357] |
| Supplier | ddlSupplierName | combo | no | blank = all |
| Status | ddlStatus | combo | | Pending=1, Sent=2 |
| Row: Department / Remark | ddlDepartment / txtGRNRemark | | | remark 200 |
| Remarks | txtRemarks | text | no | |

Grid `gvResultFinal` (RadGrid): tick (chkCollection), GRN No/Date, supplier, challan, bill, amount, PO info, status [cs:309-323].

## Buttons and actions
| Button | ID | Effect | Confirm |
|---|---|---|---|
| Search | btnSearch | `uspGetGRNforStore` | - |
| Save | btnSave | `uspSaveGRNDetail` for ticked rows [cs:192-243] | `Do you want to Save?` |
| UnAcknowledge | btnUnAck | opens UnAcknowledgeGRN popup [cs:290-301] | - |
| Print | btnPrint | report | - |

## Popups
- Search request: From/To, Request No (20), Filter, Clear Filter, Close, row Select.
- UnAcknowledge GRN: Request No combo, grid, Resend (btnResend).

## Rules and messages
`Please Select Location To !` (leading space) [cs:235]; `Please Select GRN !` [cs:251; UnAcknowledgeGRN.aspx.cs:164]; `Please Select a Return to Print !` [cs:442]; save/resend results are the procedure's status text [cs:241].

## Status lifecycle
Pending -> Sent -> Acknowledged (screen 14) or UnAcknowledged, then Resend.

## Effect on stock/money
No stock change in page code; it records hand-over of GRN bills to accounts.

## Version 26 differences
None found (no V26 file).

## Test ideas
| # | Title | Steps | Expected | Creates data? | Priority |
|---|---|---|---|---|---|
|1|Send GRN|search Pending, tick, Location To, Save|success text; moves to Sent|yes|P1|
|2|No tick|Save|`Please Select GRN !`|no|P1|
|3|No Location To|tick, Save|message|no|P2|
|4|Load by request no|Go|rows shown, Save hidden|no|P2|
|5|Resend after un-ack|popup, tick, Resend|back to Sent|yes|P2|
|6|Two GRNs|tick two, Save|both sent|yes|P2|

## Suspected code defects
1. Location To is checked after rows are processed (works but late) [cs:232].
2. Print guard compares to "0", not empty [cs:439].

## Not verified / unknown
Procedure rules, printed output, report content, whether already-sent rows can be re-saved.
