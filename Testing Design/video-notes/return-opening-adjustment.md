# Supplier Return, Stock Adjustment and Opening Balance

Source: frames only (all 26 contact sheets in `out/sheets/return-opening`; s-NN below is the sheet number). The transcript was NOT reviewed: `out/return-opening.srt` did not exist when this was written, so nothing here comes from speech. Lines marked INFERRED are not directly visible. Frames are samples, so a popup or message that was not captured may still exist.

## Actors and setup
- Admin does every step, with store Central Drug Store IP. Screen date is 01/12/2026 (DD/MM), about 17:37 to 17:52.
- Test data used (INFERRED as preconditions): a posted GRN with stock still in store; items with batch stock; an item with no batch being entered for opening.

## Paths under /Pharmacy/ (all opened from the menus)
- Supplier Return: Purchase > Supplier Return, `Transaction/ReturnToSupplier.aspx` (MPG=P626)
- Adjustment and Opening Balance: Purchase > Opening Bal./Adj., `Transaction/OpeningAndAdjustment.aspx` (MPG=P1353)
- Stock check: Utility > Item Wise Stock, `Master/ItemWiseStock.aspx` (MPG=P775)
- The recording starts on `PurchaseOrder/WorkOrder.aspx`, which is not used here.

## Flow 1: Supplier Return against a GRN (s-03 to s-13)
Header fields: Return No (Go, Search), Return Date (disabled), Status, Remarks, Supplier*, GRN/Bill Ref No., Gate Pass No, Status Type*, Return Type (default Non Returnable), GRN No, Reason*. Also "Show Only Supplier's Items" and Add New Item. Buttons: Cancel, Previous Return, Next Return, New, Save, Print.
Grid: Item Name, Batch No, Expiry Date, Department Stock Qty, Qty, Rate, CGST%, SGST%, IGST%, Net Amt, GRN No, Manual Grn No, Remarks, delete.

1. The presenter opens the GRN search to find the supplier and GRN (A&A Enterprises, GRNCDS26/338, 2 items, 230).
2. Supplier* = A&A Enterprises. GRN No lists that supplier's GRNs (26/338, 26/334). Pick 26/338.
3. Both GRN lines load (HemosIL cleaning agent qty 10; MCB 40A qty 20; total 230.10). Supplier becomes disabled, GRN/Bill Ref No. fills with the GRN number, and Add New Item disappears.
4. One line is removed, leaving MCB 40A (INFERRED: by the row delete icon). Qty changed from 20 to 10; Net Amt goes 118 to 59.
5. Status Type options: Return Against Credit Note, Return Against Item. Chosen: Return Against Item. Reason = Nearly Expiry Goods.
6. Save: Return No 26-274, Status OPEN. A Post button appears, plus Returnable Gate Pass No. (26-274) and Expected Return Date (today).
7. Search popup "Search Documents Return to Supplier": From/To Date, Supplier, Status; columns Supplier, Return No, Return Date, Status, Gate Pass No, GRN No, Net Amt. Select reopens the document.
8. Post: "Return Posted Sucessfully..." (product spelling), Status POST, Department Stock Qty 20 to 10. Post, Cancel and Save disappear; Email appears. No confirm dialog was captured.
9. Item Wise Stock (MCB 40A): Central Drug Store IP closing balance 10.

## Flow 2: Supplier Return without a GRN (s-14 to s-18)
1. Supplier* = A V Enterprises, GRN No left blank, Add New Item.
2. Add Item popup: Generic, Brand (`%%%` lists items with stock), "All Items (Including Zero Stock)", Batch, Expiry, Department Stock Qty, Qty, UOM, Cost Price, Disc %, Disc Amt, Net Amt. Legend: Lock Expiry, Short Expiry, Expired. Add To Basket (F4), then Proceed (F9).
3. DOLO 650, batch 89UIHWJKHE, qty 5, cost 3.50, IGST 5, net 17.50.
4. Status Type = Return Against Credit Note, Reason = Due to Batch Problem. Save: 26-275 OPEN. Post: POST, banner "(Return Posted On Date: 01/12/2026 5:47PM)".
5. Stock in Central Drug Store IP goes 755 to 750 (confirmed in Item Wise Stock).

## Flow 3: Stock Adjustment (s-18 to s-22)
Fields: Adjustment / Opening Balance radios, Receipt(Add) or Issue(Deduct), Document No, Adjustment Date (disabled), Approved By* (Admin), Remark, TargetRate, Adjustment Type (left at "Select"), Item Name*, Batch/Lot No.*, Rate*, MRP*, Quantity* (current stock shown below as "Stock(n)"), Tax, Expiry Date*, Status, Add To List.

1. Pick DOLO 650 and batch 89UIHWJKHE: Rate 3.5, MRP 4.67, expiry and Stock(750) fill in.
2. Choose Issue(Deduct), Quantity 10, Add To List: line shows Qty -10, Total Rate 35.
3. Save: "Record Saved." and the form clears. Adjustment Type "Select" was accepted.
4. Search: Doc No 26-275, type Adjustment, OPEN. Select: loads with Modify and Post.
5. Post: "Record Posted.."
6. Item Wise Stock: 750 to 740.

## Flow 4: Opening Balance (s-22 to s-26)
1. Choose the Opening Balance radio. The Receipt/Issue and Adjustment Type controls are hidden, the date label is Opening Date, and Batch/Lot No. is free text.
2. Cashew Nuts 200gm, batch 7824yuie, Rate 50, MRP 200, Quantity 30, Tax 5, Expiry 17/09/2027, Add To List: Total Rate 1500.
3. Save: "Record Saved.." Search and reopen: 26-272, Open, with Modify and Post.
4. Post: browser confirm "Are you sure, you want to Post ?" > OK.
5. Item Wise Stock: closing balance 80. Clicking the balance opens a batch popup (Store, BatchNo, Current Stock, CostPrice, Expiry, MRP, Target Rate, Barcode, Update BarCode): UIYD87F 50 (existing GRN stock) and 7824yuie 30.
6. Search lists 26-272 (Opening) and 26-275 (Adjustment), both POST.

## Checks worth automating
- Return post lowers batch stock by the return qty; a saved, unposted document should not (the latter was not shown).
- Adjustment Issue(Deduct) and Receipt(Add) change stock only after post (only Deduct was shown; stock between Save and Post was not checked).
- Opening balance post creates the new batch with the entered qty, cost, MRP and expiry.
- Selecting a GRN locks Supplier and fills GRN/Bill Ref No.

## Possible defects (observed once, not confirmed)
- Reopening posted opening document 26-272 shows the heading "Adjustment", "Adjustment Date" and Adjustment Type while the Opening Balance radio is selected (s-25).
- Total Rate shows 0 on reopened Adjustment and Opening documents (was 35 and 1500 at entry).
- Total Rate is positive (35) for a negative quantity.
- After "Record Posted", Post is still shown on the cleared form.
- Return Type is Non Returnable, yet a Returnable Gate Pass No. and Expected Return Date appear after Save.

## Questions for the BA
- Batch 89UIHWJKHE was bought from A2 Medicos but returned to A V Enterprises without a GRN. Is that allowed?
- Should Opening Balance be allowed for an item that already has GRN stock?
- Is Adjustment Type meant to be mandatory?
- Return 26-275 and Adjustment 26-275 share a number. Separate series?
- Who approves adjustments in practice? Only "Approved By = Admin" was shown.

## Not shown
Cancel, Modify, return or deduct quantity above stock, zero or negative quantity, missing mandatory fields, expired batches, Receipt(Add) adjustment, print or email output.
