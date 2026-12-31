# 10. Intimation / Patient Intimation Status (menu: Inventory > Intimation; also dashboard "Pharmacy Clearance" link)

Source is older than the deployed build; nothing here is confirmed live.

## Files (classic and V26)
`EMRBILLING/Popup/PatientIntimationStatus.aspx`, `PatientIntimationStatusV26.aspx`, `PatientIntimationStatus.aspx.cs`; popup `Pharmacy/Transaction/OpenTransactionsIntimation.aspx(.cs)`. URL parameter `PT` = PHR (pharmacy), BILL, IC (insurance) [code EMRMaster.master.cs:859-884]. The match to manual section 10 is from its content [manual].

## Purpose
Move an inpatient's discharge status: Sent for Billing -> Pharmacy Clearance (and later billing/insurance steps), or cancel a step with a reason [manual] [code].

## Preconditions and setup flags
- `PT=PHR` requires a selected store [code cs:30-32].
- Patient marked "Sent for Billing".
- Flags: `IsRemarksOnPharmacyClearance` (always ask reason), `IsCheckConsignmentServiceOnPharmacyClearance`, `IsCheckConsignmentIndentAck`, `IsShowIntimationDeptStoreTypeFlag` (filter by store type) [code cs:55-65,203-214,692].

## Fields
| label | control ID | type | required | limits/default |
|---|---|---|---|---|
| Status | ddlFilter | combo, autopostback | yes | PHR: Sent for Billing (SB), Pharmacy Clearance (PC); BILL: PC, FR; IC: FR, IC; first selected [code cs:83-112] |
| Search On | ddlSearchOn | Select, UHID (UH), Encounter No (EN), Invoice No (IV), Patient Name (PN) | no | |
| (search text) | txtSearch | text | no | max 20 |
| cancel reason | txtCancelationReasons | text | when asked | max 80 |
| Is Implant Item Given | chkImplantGiven (txtImplantRemark read-only) | checkbox | if implant required | |

Grid gvService: Sno, IP No (tooltip on row = status history), Department, UHID, Patient Name, Bed No, Bill No, Bill Date, Intimation Date, Entered By, Encounter Status, Remarks, Update Status. 20 per page with page links.

## Buttons and actions
| button | ID | effect | confirm |
|---|---|---|---|
| Refresh | btnSearch | search | none |
| row status icon | btnCategory + menuStatus | menu of next statuses; click applies immediately or opens reason box | none |
| Update Status / Cancel | btnUpdateStatus / btnCancel | apply / close reason box | none |
| Yes / Cancel | btnYes / btnCancelBill | proceed when bill not prepared | |
| Save / Cancel | btnImplOk / btnImpCncl | implant confirmation | |
| IP No link (IC view) | lnkBillPreview | bill preview report | |

Row icon visibility, PHR: rows not yet in Pharmacy Clearance show it when their department id is 0 or equals the login store [code cs:429-456]. No icon when filter is 0 [490-492].

## Popups
- Reason box "Please enter cancel reason : " when the status activity starts with `P` or remarks flag is Y [code cs:537-549].
- "Patient bill not prepared!.. Do you still wants to proceed..." (status 185, discharged, no invoice) [aspx:270, cs:618-629].
- "Implant Required for this Patient." [aspx:237].
- Pharmacy Clearance (OpenTransactionsIntimation): opens instead of updating when the patient has pending IPD returns (activity not P). Grids: pending return documents and pending ward requests (Patient, Indent Date/No, Encounter, Item, Ward, Bed, Qty, IssueQty, Balance, Employee) [code cs:654-663].

## Rules and messages (cs line)
- "Patient discharge not save !" 635-636
- "Pharmacy clearance is restricted. Consignment Item against a service is pending to be billed to pt." 688 (alert only, does not stop)
- "Pharmacy Clearance not allowed. Consignment indent items pending for Acknowledgement. Indent No: ..." 716
- "Pharmacy Clearance not allowed. Items pending for IP Issue. Indent No: ..., Item Name: ..." 740
- "Patient OT Clearance Not Yet Done, can not File Received !" 767/804; "... can not discharge !" 886
- Save result text is the database `@Error` value 778
- Pharmacy clearance checks run only for status id 197 [665]; SMS "Discharge Intimation" is sent for BILL cash / IC non-cash patients [566-585].

## Status lifecycle
SB Sent for Billing -> PC Pharmacy Clearance -> FR File Received / billing -> IC Insurance Clearance; `BP` Bill Prepared also exists [code cs:114-146]. Cancel entries require a reason [manual].

## Effect on stock/money
No stock movement. Controls discharge billing flow.

## Version 26 differences
All server controls present (some with lowercase `id=`); 13 template columns in both. V26 has no separate `RadCodeBlock`; menuStatus and RadWindow1 exist. Uses V26 master.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|List Sent for Billing|Open PHR view|Patients listed|no|P1|
|2|Search by each criterion|UHID, IP, Invoice, Name|Filtered|no|P2|
|3|Pharmacy clearance|Row icon > Pharmacy Clearance|Saved; row moves to PC filter|yes|P1|
|4|Cancel sent for billing|Menu item, enter reason, Update Status|Reverted, reason in history|yes|P1|
|5|Cancel without reason|Update Status with empty box|Should be rejected|yes|P1|
|6|Pending IPD return|Clear patient with pending return|Popup, no status change|no|P1|
|7|Pending IP issue / indent ack|Flag Y|Blocked with message|no|P1|
|8|Other store's patient|Row of another department|No icon|no|P2|
|9|Double click update|Update twice|Single entry|yes|P2|
|10|Text in UHID search|Letters in UHID|Not "all patients"|no|P2|

## Suspected code defects
- Consignment-service case says "restricted" but does not stop the clearance [code cs:688-690].
- Non-numeric UHID converts to 0 and lists everyone [code cs:178-180].
- Clearance rules depend on hard-coded status ids 197 and 185 [618,665].
- Paging handler passes a zero-based page index to a one-based loader [code cs:371-385].
- One-shot `Session["IntimationCheck"]` flag is shared across tabs and can swallow an update silently [752,871].

## Not verified / unknown
Menu item labels (from database), whether an empty reason is accepted, exact "Sent for Billing" origin.
