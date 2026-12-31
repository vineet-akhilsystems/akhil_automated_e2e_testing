# 12. Change Store (menu: Inventory > Change Store)

Source is older than the deployed build; nothing here is confirmed live.

## Files (classic and V26)
`Pharmacy/ChangeStore.aspx`, `Pharmacy/ChangeStoreV26.aspx`, shared `ChangeStore.aspx.cs`. Video path `/Pharmacy/ChangeStore.aspx?MPG=P335` [video].

## Purpose
Select the store used by all following transactions [manual].

## Preconditions and setup flags
- Login; empty `UserID` redirects to `~/Login.aspx` [code cs:30-32].
- `IsRequiredUserWiseDepartmentforChangeStore` = `Y`: list is user-wise (user, module, group); else group/facility-wise [code cs:50-58].
- `LockEnableInInventory` = `Y`: on Proceed the store lock is read and `IsLockStore`, `UnlockPageId1/2` stored in session [code cs:123-151].

## Fields
| label | control ID | type | required | limits/default |
|---|---|---|---|---|
| Select Store * | ddlStore | RadComboBox, autopostback | yes | empty text `[ Select ]`; values seen: Medical Store, Central Store, Central Drug Store IP, Faisal, Linen & Laundry [video] |

## Buttons and actions
| button | ID | effect | confirm |
|---|---|---|---|
| Proceed | btnSave | sets `Session["StoreId"]`, `StoreName`, redirects | none |
Selecting a store moves focus to Proceed [code cs:200-202].

## Popups
None.

## Rules and messages
- "Store Name not Selected !" [code cs:80]
- Client validator: "Select Store !" (RequiredFieldValidator1, Display=None) [code aspx:52]
- "Error: <exception>" [code cs:68,194]
- Redirect: if `Session["ModuleFlag"]` = `ER`, go to previous page or `ItemIssueSaleReturn.aspx?IR=S&Code=CSI` [code cs:165-173]; else Open Transactions (V26 if flag) `?redirect=1` [code cs:179-186].

## Status lifecycle / Effect on stock or money
None. Changes only session context, which decides where stock moves later.

## Version 26 differences
Same control IDs (lblMessage, ddlStore, btnSave). No grid. V26 uses `EMRMasterV26.master`. No missing controls.

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Select and proceed|Pick store, Proceed|Open Transactions for that store|no|P1|
|2|Proceed with nothing|Click Proceed|Validation message, stays|no|P1|
|3|Store list by user|User with restricted stores|Only tagged stores (flag Y)|no|P2|
|4|Store switch takes effect|Switch store, open Item Wise Stock|Stock of new store|no|P1|
|5|Two tabs|Change store in tab B, save in tab A|Observe which store is charged (session-wide)|yes|P1|
|6|Locked store|Flag Y, locked store, open a transaction page|Lock behaviour applied|no|P2|

## Suspected code defects
- Store is session-wide: a second tab silently changes the store for an open transaction form [code cs:100-101].
- `PT` return URL ignored [code cs:100-188].
- `Session["PreviousPageUrl"] = ""` runs after `Response.Redirect(..., false)`, so it still executes; harmless but the order is odd [code cs:188].

## Not verified / unknown
How a locked store blocks pages (handled elsewhere); store master setup.
