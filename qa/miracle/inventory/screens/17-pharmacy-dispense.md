# 17. Pharmacy Dispense (menu: Inventory > Pharmacy Dispense)

Manual has a screenshot only [manual]. Source is older than the deployed build.

## Files (classic and V26)
`EMRBILLING/PharmacyDispense.aspx`, `.aspx.cs`. No V26 copy.

## Purpose
Track OP pharmacy bills through dispatch statuses (token queue), print bill/label/prescription, view returns [code].

## Preconditions and setup flags
Store selected [cs:22-24]; OP sales for the date; dispatch status master (from database). Flag `DecimalPlaces`.

## Fields
| label | control ID | type | default |
|---|---|---|---|
| Status | ddlStatus (autopostback) | All + statuses from database | All |
| From Date / To Date | dtpFromDate / dtpToDate | date | today |
| Instruction (detail row) | txtInstruction | text | read-only when from a prescription [cs:352-356] |

Tabs: Issue Details, Return Details (RadTabStrip1).

## Buttons and actions
| control | effect | confirm |
|---|---|---|
| Search (btnFilter) | reload both grids | none |
| Pending (btnPending) | alert with first pending bill | none |
| Token No link | loads items into gvService | none |
| Bill No. link | print sale report popup | none |
| Registration link | label print popup | none |
| Patient Name link | prescription popup | none |
| U (btnUpdate) | save instructions for the selected bill | none |
| H (btnHistory) | patient review popup, maximised | none |
| next-status link (lnkProceedNext, coloured) | moves bill to next status | none; hidden when no next status [aspx:350-352] |
| Return Details links | print dump return / main return | none |

gvDetails (10 per page): SN, Token No, Status, Bill No., Bill Date, Registration No, Patient Name, Mobile No, Amount, next status. Returns: SN, Dump Return No., Return No., Return Date, Registration, Patient, Amount, Status. Item grid: Formulation, Item Name, Issue Qty, Batch, Expiry, charges, Instruction, Generic Name.

## Popups
RadWindow1 reports: CashSaleReport, IPSaleDocReport (label/prescription), ReturnDocReport, PatientReview.

## Rules and messages (cs line)
- "First select Token No...." 169
- "You can not update due to wrong selection." 193
- "You are not allowed to update Doctor Instruction." 217
- "Pending dispatched Bill No.: <no>" 432 (nothing when none)
- Status change / instruction results come from the database (contain "Record Saved" / "Updated") 62-67, 209-213

## Status lifecycle
Database driven: each row carries current and next status id; one click advances. TV screen shows the same statuses (18-pharmacy-dispense-qms.md). Status names: not found in source.

## Effect on stock/money
None (stock already moved at sale).

## Version 26 differences
No V26 page.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|New OP bill appears|Make OP sale, Search|Row with token|yes|P1|
|2|Advance status|Click next status|Status and colour change|yes|P1|
|3|Full cycle|Advance to end|Link disappears|yes|P1|
|4|Status filter survives refresh|Filter, act on row|Filter kept|no|P2|
|5|Print bill|Click Bill No|Report opens|no|P1|
|6|U without selection|Click U first|First select Token No....|no|P2|
|7|U on another row|Select token A, U on B|Wrong-selection message|no|P2|
|8|Edit instruction|Non-prescription line, U|Saved|yes|P2|
|9|Returns tab|After OP return|Row, print works|no|P2|
|10|From > To date|Search|Empty, no error|no|P3|

## Suspected code defects
- Bill print passes the HiddenField object, not its value, as `seltype` [cs:101].
- `SetupId` hard-coded 1 (sale) and 204 (return) [101,391].
- Grid load errors are swallowed (message commented out) [cs:251-256].
- Grid rebinds on every PreRender [43-45].

## Not verified / unknown
Menu path, database status list, rights (no permission check in code).
