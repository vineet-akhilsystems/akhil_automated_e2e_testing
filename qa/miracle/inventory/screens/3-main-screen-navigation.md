# 3. Inventory main screen and navigation (menu: left module list > Inventory)

Source is older than the deployed build; nothing here is confirmed live.

## Files (classic and V26)
- `Login.aspx.cs` (Login), `Default.aspx` / `DefaultV26.aspx` + `Default.aspx.cs` (Default)
- `Pharmacy/ChangeStore.aspx` / `ChangeStoreV26.aspx`, `Pharmacy/Transaction/OpenTransactions.aspx` / `OpenTransactionsV26.aspx`
- `Include/Master/EMRMaster.master.cs` (menu data). Master page markup (`EMRMaster.master`, `EMRMasterV26.master`): not found in source.

## Purpose
Enter the Inventory module, pick a working store, land on the open transactions / expiry view [manual] [video].

## Preconditions and setup flags
- Logged in user with rights to the Inventory pages. Menu entries are built from the user's page rights held in session, not static markup [code EMRMaster.master.cs:851-857].
- V26 is used only if hospital flag `IsEnableHISVersion26` = `Y` for the facility AND the employee has the `IsEnableHISVersion26` user right; otherwise session value is `N` [code Login.aspx.cs:1609-1635].

## Flow
1. Login. Bad credentials: "Username/Password you entered is incorrect"; empty: "Please Type User Name and Password" [code Login.aspx.cs:1189,1195].
2. Login redirects to `default.aspx` or `defaultV26.aspx` by the version flag [code Login.aspx.cs:145-151,1175-1181].
3. Sidebar > Inventory. Video landing URL `/Default.aspx?Mpg=P426` [video po-and-grn].
4. Default: if `Session["StoreId"]` is null and ModuleId is 28, 29 or 32, redirect to `ChangeStoreV26.aspx` or `ChangeStore.aspx` [code Default.aspx.cs:15-24]. Otherwise the page is blank.
5. Change Store > Proceed > Open Transactions (V26 by flag) with `?redirect=1` [code ChangeStore.aspx.cs:179-186]. See 12-change-store.md and 11-dashboard.md.
6. If Open Transactions has no transaction rows and no expiry rows, it redirects to `~/Default.aspx` (classic, even for V26) [code OpenTransactions.aspx.cs:154-158].

## Menus
| Menu (as shown) | Entries | Source |
|---|---|---|
| Purchase | Returnable Item Part, Gate Pass Outward/Inward, Purchase Order, CreditNote-PO, Purchase Get Pass Entry, GRN, PO From Requisition, Supplier Return, Quotation Entry, Work Order, Work Order New, Opening Bal./Adj., Work Order Invoice | [video po-and-grn] [video work-order] |
| Issue And Receipt | Dept. Issue From Requisition, Receipt From Store, others | [video po-and-dept-indent] |
| Utility | Item Wise Stock, others | [video] [manual] |
| Consignment Details | Consignment Indent Ack., Consignment Receiving, Raise PO/GRN/IP Issue, Consignment Return | [manual] |
| Patient Issue/Return, Requisition and Approval | see manual sections 6 and 7 | [manual] |

Exact click path to Change Store from the sidebar: not captured [video].

## Fields / Buttons
No fields of its own. Navigate by menu; do not deep-link, the query string carries `MPG` and `OP` session context [video].

## Popups
None.

## Rules and messages
- Screens opened without a store redirect to `/Pharmacy/ChangeStore.aspx?Mpg=P335&PT=<page>` (classic URL, even on V26) [code e.g. AcknowledgeIndent.aspx.cs:26-28].
- The `PT` return value is ignored by Change Store (the code that read it is commented out) [code ChangeStore.aspx.cs:100-188].

## Status lifecycle / Effect on stock or money
None.

## Version 26 differences
- Login, Default and Change Store honour the version flag. Store-missing redirects and Change Facility always go to classic Change Store [code ChangeFacility.aspx.cs:94].
- V26 menu layout: not found (master markup absent).

## Test ideas
| # | title | steps | expected | creates data? | priority |
|---|---|---|---|---|---|
|1|Inventory entry asks for store|Fresh login > Inventory|Change Store shown|no|P1|
|2|Proceed lands on Open Transactions|Select store > Proceed|Open Transactions, or blank Default if nothing open|no|P1|
|3|Menu matches rights|Open each menu above|Entries the user has rights to|no|P2|
|4|V26 routing|Login as V26-enabled user|`V26` pages for Default, Change Store, Open Transactions|no|P1|
|5|Deep link without store|New session, open a Consignment URL|Redirect to Change Store; after Proceed user is NOT returned to the page|no|P2|
|6|V26 user keeps V26 UI|V26 user deep links without store|Observe: classic Change Store appears|no|P2|

## Suspected code defects
- Store-missing redirects are hard-coded to the classic page [code].
- `PT` return URL is passed but never used [code].

## Not verified / unknown
- Full menu tree, menu IDs, V26 master page, rights needed per entry.
