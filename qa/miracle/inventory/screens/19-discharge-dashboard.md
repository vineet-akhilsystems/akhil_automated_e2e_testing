# 19. Discharge Dashboard (menu path not found)

## Files (classic and V26)
**Not found.** No `.aspx` in the supplied source matches "Discharge Dashboard" or "Patient Activity" (searched file names and page text).

## Purpose
"Discharge Dashboard screen is to view the Patient Activity throughout the HIS." [manual]. Nothing else is stated.

## Preconditions and setup flags
Not found.

## Fields / Buttons and actions / Popups / Rules and messages
Not found. Do not invent controls; capture them from the live screen before designing tests.

## Related screens that exist in source (NOT confirmed to be this screen)
- `Pharmacy/SaleIssue/DischargeIntimation.aspx` "Discharge Intimation": patient list (IP No, Registration No, Patient Name, Intimation Date, Created By, Encounter Status, Remarks, Patient Type); Select opens the discharge summary PDF; printed rows turn green; counter "Discharge Summary Not Viewed = n"; GetInfo refreshes [code DischargeIntimation.aspx.cs:82-134,179-190].
- `EMRBILLING/Popup/PatientIntimationStatus.aspx`: discharge status steps (10-intimation.md).
- Pharmacy Dashboard drill-downs include discharge reports [code PharmacyDashboard.aspx.cs:383-525].

## Status lifecycle / Effect on stock or money
Not found. Expected read-only, unverified.

## Version 26 differences
Not found.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Discover screen|Find menu entry, record controls|Documentation updated|no|P1|
|2|Page loads|Open from menu|No error|no|P2|
|3|Patient activity consistency|Compare a patient with Intimation status|Same status|no|P2|

## Suspected code defects
None can be assessed.

## Not verified / unknown
Everything except the one manual sentence. The screen may live in another module or repository.
