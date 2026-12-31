# 16. Change Facility (menu: Inventory > Change Facility)

Manual lists the section with a screenshot only [manual]. Source is older than the deployed build.

## Files (classic and V26)
`Pharmacy/ChangeFacility.aspx`, `ChangeFacility.aspx.cs`. No V26 copy found.

## Purpose
Switch the login facility (and entry site), then pick a store again.

## Preconditions and setup flags
User mapped to more than one facility; list comes from hospital location, user and group [code cs:45]. Empty `UserID` redirects to login [code cs:30-32].

## Fields
| label | control ID | type | required | limits/default |
|---|---|---|---|---|
| Select Facility * | ddlFacility | RadComboBox, autopostback | yes | `[ Select ]` |
| (blank label, entry site) | ddlEntrySite | RadComboBox | no | static item "EntrySite" (value empty) until a facility is chosen [code aspx:54-56] |

## Buttons and actions
| button | ID | effect | confirm |
|---|---|---|---|
| Proceed | btnSave | sets FacilityID, FacilityName, FacilityType, EntrySite; redirects to `ChangeStore.aspx?redirect=1` | none |

## Popups
None.

## Rules and messages
- "Facility Name not Selected !" [code cs:68]; client validator "Select Facility !" [code aspx:46]
- "Error: <exception>" [code cs:58,101,140]
- Choosing a facility fills entry sites for that user and facility [code cs:121-134].

## Status lifecycle / Effect on stock or money
None directly; all later documents belong to the new facility.

## Version 26 differences
No V26 page. V26 users are sent to the classic Change Store afterwards [code cs:94].

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Switch facility|Select, Proceed, pick store|Header and data show new facility|no|P1|
|2|Nothing selected|Proceed|Validation, stays|no|P2|
|3|Select then leave|Select facility, do NOT Proceed, open a list screen|Expected old facility; code suggests new one|no|P1|
|4|Old store after switch|Switch facility, leave Change Store without Proceed, open a screen|Must not use previous facility's store|no|P1|
|5|FacilityType|Switch to facility of another type|Behaviour follows new type|no|P2|
|6|V26 user|Switch facility|Observe classic/V26 Change Store|no|P2|

## Suspected code defects
- `Session["FacilityID"]` changes as soon as the dropdown changes, before Proceed [code cs:127].
- `FacilityType` is taken from the first facility row, not the selected one [code cs:50,92].
- `StoreId` is not cleared on facility change, so a store from the old facility can remain [code cs:88-94].
- Redirect ignores the V26 flag [code cs:94].
- Entry site keeps the previous selected index after rebinding [code cs:130-135].

## Not verified / unknown
Menu position; whether the live build has a V26 version.
