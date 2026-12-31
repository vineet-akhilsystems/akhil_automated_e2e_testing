# 18. Pharmacy Dispense QMS (token display screen; menu path not found)

Manual has a screenshot only [manual]. Mapping of this section to the TV screen file is an inference.

## Files (classic and V26)
`EMRBILLING/TVScreenForPharmacyDispense.aspx`, `.aspx.cs`. No V26 copy.

## Purpose
Auto-refreshing waiting-area board of today's pharmacy tokens [code].

## Preconditions and setup flags
Logged-in session with store (else Change Store). Flag `TVScreenRefreshRateForPharmacyDispense` = seconds between pages [cs:90-91].

## Fields
Display only. gvDetails (8 per page): Token, Status, Patient Name, Registration No, Counter. Hidden fields hold facility, store, refresh rate.

## Buttons and actions
None. `tmTimer1` ticks every 1000 ms; counts down, then shows the next page and reloads; last page wraps to first [cs:119-140,171-177].

## Popups
None.

## Rules and messages
- Shows only today's records for the store, all statuses [cs:102].
- Row and status coloured by status colour [147-155]. A blink branch exists for the patient-intimation status but both paths set the token visible [156-162].
- No user messages.

## Status lifecycle
Follows 17-pharmacy-dispense.md.

## Effect on stock/money
None.

## Version 26 differences
No V26 page.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Today's tokens|Open after sales|Listed with status|no|P1|
|2|Status sync|Advance on Dispense screen|Updated within refresh time|yes|P1|
|3|Paging|More than 8 tokens|Rotates and wraps|yes|P2|
|4|Refresh flag unset|Flag missing|Should not reload every second|no|P2|
|5|Store isolation|Two stores|Only own store|no|P1|
|6|No session store|Fresh session|Change Store redirect|no|P2|
|7|Privacy|Check columns|Only agreed patient data shown|no|P2|

## Suspected code defects
- Hard-coded fallbacks: facility 2, hospital location 1, store 1150 [cs:59-64,98-101].
- With no store it takes the first store in the list and writes it into the session [70-76].
- Missing refresh flag gives 0, so it pages and queries every second [128-138].
- Blink effect does nothing [156-162].

## Not verified / unknown
How it is launched; whether unattended screens survive session timeout; counter assignment.
