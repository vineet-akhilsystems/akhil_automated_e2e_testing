# 15 Store Wise Supplier (Inventory > Store Wise Supplier; page header reads "Change Store")

Nothing is confirmed live: the source is older than the deployed build. Folder `Common_Inventory/Pharmacy/`. `cs:N` = StoreWiseSupplier.aspx.cs.

## Files
`StoreWiseSupplier.aspx`, `StoreWiseSupplierV26.aspx` (master EMRMasterV26), shared .cs.

## Purpose
Map suppliers to a store [manual 15 heading only; behaviour from code]. The PO screen reports `Supplier not tagged with Store` when missing.

## Preconditions and setup flags
Logged in (else Login.aspx) [cs:30-32]; stores and suppliers exist. Flag `IsRequiredUserWiseDepartmentforChangeStore` limits the store list to the user [cs:53].

## Fields
| Label | ID | Type | Required |
|---|---|---|---|
| Select Store | ddlStore | RadComboBox "[ Select ]", autopostback | yes |
| Supplier list | gvcheckboxlist: chk, chkAll, hdnsupplierId | checkboxes | |
| Mapped list | gvDetails: Department Name, Supplier Name, Action (lnkbtndel) | grid | |

## Buttons and actions
| Button | ID | Effect | Confirm |
|---|---|---|---|
| Save | btnSave | `PhrSaveStoreWiseSupplier` with all ticked ids [cs:143-205] | none |
| Delete row | lnkbtndel | same method with the row id [cs:251-271] | `Are you sure to delete ?` |

## Popups
None.

## Rules and messages
`Store Name not Selected !` [cs:132]; validator `Select Store !` [V26:47-48]; success is the procedure text containing "Save" or "Update" [cs:201, 266].

## Status lifecycle
Mapped / deleted.

## Effect on stock/money
None; controls which suppliers a store can use.

## Version 26 differences
- The mapped grid stores the row id in `HiddenField1` and the supplier label in `Label2` [V26:93, 101]; delete looks up `hdnsupplierId` [cs:254] and reads it without a null check [cs:256], so Delete should fail in V26. Verify first.

## Test ideas
| # | Title | Steps | Expected | Creates data? | Priority |
|---|---|---|---|---|---|
|1|V26 delete|V26 page, delete a mapping|removed (code predicts error)|yes|P1|
|2|Map suppliers|store, tick 2, Save|rows in list|yes|P1|
|3|No store|Save|`Store Name not Selected !` or validator|no|P2|
|4|Duplicate mapping|save same twice|no duplicate rows|yes|P2|
|5|Save with none ticked|store, Save|observe; existing mappings must survive|yes|P1|
|6|Select all|chkAll|all ticked|no|P3|
|7|PO dependency|unmapped supplier on PO|`Supplier not tagged with Store`|no|P2|

## Suspected code defects
1. V26 delete id mismatch (above).
2. Changing store does not reload ticks or filter the list; it only moves focus [cs:217-219].
3. Save has no check that any supplier is ticked [cs:143-200].
4. Page header says "Change Store" [aspx header label].
5. Ticks are sent per page render; `chk_CheckedChanged` posts back on every tick [cs:235].

## Not verified / unknown
Whether save adds or replaces mappings; permissions; video none.
