# Miracle HIS - Inventory: Purchase Order and GRN (automation notes)

Source: 296 frames, one per 5 s (about 24:35). All 50 contact sheets read. Times are m:ss, accurate to about 5 s, so a click between two frames is not observed.
Tags: **SEE** = on screen, **SAID** = transcript (section 12), **INFER** = my deduction.

## 1. Actors, environment
- SEE: one user, `ADMIN`, creates, verifies, authorises and posts. Organisation "Akhil Systems Pvt. Ltd.", store "Medical Store", header "Ver# 21.26.02.01". App date 01/12/2026, format DD/MM/YYYY.
- SEE: internal host `10.0.8.169:354`, plain HTTP. ASP.NET `.aspx` pages; pop-ups are in-page windows, except two native browser confirms (section 7).
- INFER: in a real site, creator, verifier and authoriser may be different roles ("Approval Required L1"). Not demonstrated.

## 2. Preconditions and master data
- Logged in (login not shown). Store selected through Change Store. Options SEE: Central Store, Faisal, Linen & Laundry, Medical Store.
- Suppliers: A TO Z OFFICE SOLUTION (has state, GSTIN), AAR DEE DISTRIBUTION HOUSE. The supplier list shows apparent duplicate rows.
- Items (HSN from print; IGST as applied):

| Item | HSN | IGST % | Unit | Stock before -> after |
|---|---|---|---|---|
| DOLONEX 40MG 2ML INJ (generic PIROXICAM, manufacturer PFIZER LIMITED) | 30042019 | 5 | NOS(1*1) | 2000 -> 2020 |
| (TUBULAR) CONNECTING ROD 300MM - SURGI+MADE PVT. LTD. | 90211000 | 5 | NOS(1*1) | 1988 -> 2018 |
| 16AMP SOCKET WHITE - LEGRAND | 85320000 | 18 | NOS(1*1) | 1995 -> 2015 |
| 16 AMP SOCKET CORAL (GREY) | 85366910 | 18 | NOS(1*1) | 2010 before; after not shown |
| 3 MODULAR PLATE - LEGRAND | 85320000 | 18 | NOS(1*1) | 2000 -> 2030 |

- INFER for automation: batch numbers, challan and invoice numbers should be unique generated values; assert stock as a delta, never an absolute.

## 3. Screens and URL paths
Query strings carry `MPG=<page id>` plus an `OP=` session context string; navigate by menu, do not hard-code the query.

| Screen | Path | Menu |
|---|---|---|
| Inventory landing | `/Default.aspx?Mpg=P426` | left sidebar > Inventory |
| Change Store | `/Pharmacy/ChangeStore.aspx?MPG=P335` | (opened from sidebar Inventory menu; exact click not captured) |
| Open Transactions | `/Pharmacy/Transaction/OpenTransactions.aspx?redirect=1` | after Proceed |
| Purchase Order | `/Pharmacy/PurchaseOrder/PurchaseOrder.aspx?MPG=P306` | Purchase > Purchase Order |
| GRN | `/Pharmacy/GRN/grn.aspx?MPG=P337` | Purchase > GRN (Good Receipt Notes) |
| Item Wise Stock | `/Pharmacy/Master/ItemWiseStock.aspx?MPG=P775` | Utility > Item Wise Stock |

Pop-ups (same URL): PO ITEM DETAILS, SEARCH PO, Search PO (from GRN), Item Batch Details, GRN Item Charge Detail(s), Search GRN, PurchaseOrderReport (PDF), rptPrintGRN (PDF).
Other Purchase menu entries SEE, not used: Returnable Item Part, Gate Pass Outward/Inward, CreditNote-PO, Purchase Get Pass Entry, PO From Requisition, Supplier Return, Quotation Entry, Work Order, Work Order New, Opening Bal./Adj., Work Order Invoice.

## 4. Numbered flow

### A. Open the store
1. 0:00 Starting state: a saved GRN 26-27/13 from before the recording. 0:30 click sidebar **Inventory**.
2. 0:45 Change Store: **Select Store*** = Medical Store (0:50), click **Proceed** (0:55).
3. 1:05 Open Transactions loads.

### B. Create PO 26-27/14
4. 1:25 **Purchase > Purchase Order**.
5. 2:35 **Supplier** = A TO Z OFFICE SOLUTION (grid dropdown: Code, Supplier Name, Supplier State, Short Name, GSTIN). PO Type stays "Purchase Order", PO Category stays "Select".
6. 2:40 **Add Item(F2)**. PO ITEM DETAILS opens (blank for a few seconds, 2:45; ready 2:50).
7. 3:15 type `dolo` in **Item Name**, pick DOLONEX 40MG 2ML INJ (grid: Item Code, Item Name, Stock, Marketed By). Unit, Rate 37.65, MRP 42, IGST 5, Stock In Hand 2000 auto-fill.
8. 3:20 **Quantity** 20.
9. 4:20-4:30 overwrite **Rate** with 40. 4:40 **MRP** 60.
10. 4:50-4:55 **Delivery Date** = 02/12/2026 (calendar).
11. 5:00 **Discount (-) %** = 5.
12. 5:10 **Add To List(F4)**. Form clears; row appears in the lower grid inside the pop-up (5:30).
13. 5:40 type `%%%` in Item Name, pick (TUBULAR) CONNECTING ROD 300MM. Qty 30, Rate 30 (was 18.39), MRP 524.14, delivery 02/12/2026. Add it (5:55; cursor on Save(F9), 2 rows at 6:00).
14. 6:10 item 16AMP SOCKET WHITE - LEGRAND ("Pending PO Qty 10" shown). Qty 20, Rate 30 (was 144.98), MRP 60 (was 235). 6:40 **Add To List(F4)**.
15. 6:45 main PO shows 3 lines; Supplier is now locked. Totals: Qty 70.00, Charges 151.00, Total Amt 2451.00. (How the item pop-up was closed was not captured; INFER Close or Save(F9).)
16. 7:25-7:30 **Save**. 7:35 native confirm "Are You Sure That You Want To Save ?" > **OK** (7:40).
17. 7:45 "Record Saved... PO No : 26-27/14"; prompt "Do you want to print?" > **Yes** (8:00). PDF shows PO Status "PO Unauthorized", Indent No "PO WITHOUT INDENT".

### C. Verify and authorise
18. 8:35 **Search** (toolbar) > SEARCH PO. Row 26-27/14: Unauthorized, GRN STATUS "GRN Pending". 8:40 click **Select**.
19. 8:45 header "PO Unauthorized"; toolbar now Close PO, New, Cancel, Modify, Verify, Print, Export, Search; checkbox Amendment (ticked), Amendment Remarks, PO Annexures.
20. 8:50 **Verify** > "PO Verification Succeeded !".
21. 8:55 **Authorized** (button left of Hold) > 9:00 "PO Authorized" + "Authorized Succeeded !"; the button now reads "Unauthorized".
22. 9:20-9:45 Search again: Created/Verified/Authorized By ADMIN, Authorization "Authorized", Approval Required L1, Approve Upto L1, GRN STATUS "GRN Pending".

### D. GRN against the PO (GRN 26-27/14)
23. 10:05 **Purchase > GRN**.
24. 10:40-10:55 click the blue link **Po. No.** > Search PO pop-up, pre-filtered Authorization = Authorized and **Pending PO** ticked. 11:15 Select 26-27/14.
25. 11:20 loads Supplier (locked), Po. No., P.O. Date, PO Amount 2451.00 and 3 lines with Qty 0.00, Amount 0.00.
26. 12:00 **Save** without batches > 12:20 red "Please Add Atleast One Item And Batch Details Before Saving..." (SAID: deliberate negative test).
27. 12:35 line 1 **Batch** icon > Item Batch Details. Defaults from PO: Received Qty 20, Free 0, Unit Cost 40, Net Effective 798, MRP 60, Sale Price 60, Charges -2, Expiry 01/12/2029.
28. 12:55-13:05 **Batch No** = free text (UIWEJKDFWEH), **Expiry Date** = 19/06/2030.
29. 13:25-13:35 Charges icon > GRN Item Charge Detail(s): IGST 5% 38.00, Discount 5% 40.00, HSN 30042019, Total 798. **Save(F9)**.
30. 13:40 batch row now reads Net Effective 760, Charges -40, Unit Cost Actual 38 (see section 10).
31. 13:50 **Proceed(Alt+s)**. 13:55 line 1 green: Qty 20, Amount 798.00.
32. 14:25 line 2 Batch: Batch No WEDFWEH, expiry 19/06/2030, Proceed. Amount 945.00 (14:40).
33. 14:50 line 3 Batch: Batch No SDHKFU8, expiry left 01/12/2029, Proceed. Amount 708.00 (15:00).
34. 15:25 **Delivery Order Number*** = `yue8d`; **Challan Date*** 01/12/2026; **Invoice Number*** = `wduydq3`; Bill Date 01/12/2026 and Bill Amount 2451 pre-filled.
35. 15:30 **Remarks*** = test text (print shows "tetsed"). 
36. 15:40 **Save** > "Record Saved with GRN No: 26-27/14", "Do you want to print ?" > **Yes** (15:55). Save button becomes **Update**. No save confirm was captured.
37. 16:05 rptPrintGRN: Status OPEN, GRN Against "With PO".
38. 16:15 **New** > confirm "Are you sure want to create new GRN ?" > OK. 16:25 Post GRN clicked on the blank form; no message captured.

### E. Check stock, then Post
39. 16:40 click link **GRN No** > Search GRN. 17:10 Select 26-27/14 (Status OPEN).
40. 17:40 **Utility > Item Wise Stock**, Store Wise, Item = DOLONEX: Closing Balance **2000**, last purchase GRN Status OPEN.
41. 18:15-18:25 Purchase > GRN, reload 26-27/14. 18:30 **Post GRN**.
42. 18:35 red "(GRN POSTED ON DATE: 01/12/2026)", print prompt; Cancel GRN and Post GRN disabled; new columns Barcode (ticked), Labels (= qty) and button **Barcode Print**.
43. 18:50-19:00 Item Wise Stock: Closing Balance **2020**, GRN Status POST.

### F. GRN without PO (GRN 26-27/15)
44. 19:45 Purchase > GRN. 19:55 **Supplier*** = AAR DEE DISTRIBUTION HOUSE; no PO.
45. 20:00 item search box: type `%%%` (placeholder "[ Search items by typing minimum 2 characters ]"), pick 16 AMP SOCKET CORAL (GREY); 20:30 pick 3 MODULAR PLATE - LEGRAND (**Add** button is beside the box).
46. 20:45 line 1 Batch: Batch No 98DFKE, Expiry 28/01/2064, Qty 50 (21:00), Unit Cost 30, MRP 50. A "Last five Purchase" table is shown (supplier, item, received qty, date, total qty, unit cost, MRP).
47. 21:05 Charges: Discount 5% (75.00), IGST 18% (256.50), Save(F9). Net 1681.50. 21:15 Proceed.
48. 21:25 line 2 Batch: Batch No WEFIG, Expiry 15/04/2058, Qty 30, Unit Cost 30, MRP 50 (was 163). IGST 18% added (162), no discount. Net 1062. Proceed (21:35). The charge pop-up for this line is not in the frames.
49. 22:00-22:10 Delivery Order Number `ui3eff`, Challan Date, Invoice Number `wrjhifvuiwer`, Remarks `tetsted`; Bill Amount auto 2744.
50. 22:25 **Save** > "Record Saved with GRN No: 26-27/15"; 22:55 New.
51. 23:00-23:15 Item Wise Stock, 3 MODULAR PLATE: Closing Balance **2000**, GRN Status OPEN.
52. 23:25 Purchase > GRN > GRN No link > Search GRN, select 26-27/15. 23:40 the narrator uses browser find for the item name. 23:45 **Post GRN**.
53. 23:50 "(GRN POSTED ON DATE: 01/12/2026)" > print **Yes**. Print: Status POST, GRN Against "Without PO".
54. 24:20-24:35 Item Wise Stock: Closing Balance **2030**. Video ends.

## 5. Fields (* = asterisk on screen)

### Change Store
Select Store* - dropdown - Medical Store.

### PO header (no asterisks visible)
PO Type (dropdown, "Purchase Order"); PO Category (dropdown, "Select"); Supplier (grid dropdown); PO Date (date, 01/12/2026); PO No. (text + GO); Approval No.; Challan No.; Challan Date (date); Invoice No.; Invoice Date (date); Manufacturer (dropdown); Approval Date; Manual Indent No.; Department To (dropdown); Currency (dropdown, Rs.); Exchange Rate (read-only, 1.00); PO Upload (file + Upload); Uploaded Supplier Docs; Uploaded Bill; Print Header; Remarks (textarea); Amendment (checkbox) and Amendment Remarks (after save).
Tabs: Item(s) Details, Term and Condition(s), General Term(s), Warranty/AMC/CMC Term(s). Legend: Rate Contract, Free Item, Partially Received, Fully Received.
Grid: Sno, Item Name, Qty, Issue Unit, Purchase Unit, Rate, MRP, Free Qty, CGST %, SGST %, IGST %, Disc %, Charges, Total Amt, Is Close (checkbox, after save), Narration (text), ManufactureName, POIndentNo, Delivery Date, Delete.

### PO item pop-up
Generic (search); Item Name (search); Supplier's Items (checkbox); Free Item (Yes/**No**); Urgent Item (Yes/**No**); Purchase Deal (auto, "20 + 0"); Packing (dropdown); **Quantity*** (number, 20.000); Free Quantity (0.00); **Rate*** (decimal, 40.00); **Unit*** (dropdown, NOS(1*1)); Gross Amount; Landing Cost; Total Amount; MRP (60); Margin; Margin %; MRP Total; Under Warranty (Yes/**No**); **Delivery Date*** (date, 02/12/2026); Pending PO Qty; Safety Stock; Manufacture (kept showing PFIZER LIMITED for later items); Main Charges (**%**/Amount); charges Discount (-), IGST (+), Frieght (+) [sic] and more; Stock In Hand; Last Month / Current Month Consumption; links View Global Stock, View Generic Stock, PO Pending Items; Last Purchase Rate(s) table.
Buttons: Add To List(F4), Save(F9), Close.

### SEARCH PO
PO Type, PO No., Authorization (ALL / Authorized), Status (Active/Cancel), Close (checkbox), Pending PO (checkbox), Supplier, From (26/11/2026), To (01/12/2026), Net Amount. Filter, Clear Filter, Close. Columns: PO No., PCA No, PO Date, Supplier, Net Amount, Created By, Verified By, Authorization, Authorized By, Approval Required, Approve Upto, GRN STATUS; row link Select.

### GRN header
GRN Type (dropdown, GRN); GRN Mode (dropdown, CREDIT); GRN No (link to search, text + Go); **GRN Date*** (read-only); **Supplier***; Po. No. (link + Go); P.O. Date; PO Amount; ReturnGatePass (link + Go); **Delivery Order Number*** (text, `yue8d`; prints as "Challan No."); **Challan Date*** (date); **Invoice Number*** (text, `wduydq3`; prints as "Bill No."); file + Upload, Uploaded Bill, Download, Del; Supplier Docs, Download; **Bill Date***; **Bill Amount*** (auto from lines, 2451); Gate Entry No.; **Received By*** (ADMIN); Inspected By; Temperature (+ unit °C); **Remarks***; Reference No; Bill Processed For Payment (checkbox); TDS Value; E-way Bill No; E-way Bill Date.
Right side: Show Only Supplier's Items (checkbox); item search + Add; Department To. Grid: Sno, Item Name, Purchase Unit, Issue Unit, Qty, MRP, Amount, Batch (icon), DepName, delete; after Post also Barcode, Labels.
Footer: Other Charges (button), Amount, Charge, Round Off Amt, Total Amount, Total GST, Tot. Disc, Tot. Other Charges, Currency, Rate, GRN Amount, Total Exclusive Amount.
Toolbar: Cancel GRN, Post GRN, Previous GRN, Next GRN, Credit Note, New, Save/Update, Print (Barcode Print after Post).

### Item Batch Details
Header: Item Name, Purchase Unit, Conversion (1), Manufacture Name. Row: Batch No (text), Expiry Date (date), Received Qty, Free Qty, Unit Cost, Net Effective Price (read-only), MRP, Sale Price (follows MRP), Charges (read-only + icon), delete; **Add Row**. Below: Unit Recd Qty, Unit Free Qty, Unit Cost, Unit MRP, Unit Sale Price, Unit Cost Actual. Buttons Proceed(Alt+s), Close. No asterisks.

### GRN Item Charge Detail(s)
Amount, Main Charges %/Amount. Rows (each % and Amount) with "Calculation On": IGST (+) = Discounted(Item Value) + Frieght + BCD; Discount (-) = Gross Amount; Frieght (+) = Other charges(Item Value); Compensation Cess (+) = Discounted(Item Value) + Frieght; Edu. Cess (+) = IGST + BCD; Higher Edu. Cess (+); BCD (+) = Discounted(Item Value). HSN Code, Total Amount. Save(F9), Close.

### Search GRN
Search By, Search Keyword, Supplier, Status, From Date (21/11/2026), To Date, GRN Without PO, GRN Payment Pending, GRN Type (All). Columns: GRN No, GRN Date, Supplier Name, TOTAL NO. OF ITEMS, PO No, PO date, Gate Entry No, Challan No, Bill No, Total Amount, Bill Amount, Diff(GRN - Bill), Status, Encoded By, Posted by, Modified by; row link Select.

### Item Wise Stock
Store Wise/Supplier Wise, Generic, Item Name; result: Facility, Is Hospital Formulary, Store, Marketed By, **Closing Balance**, Generic Name. Last Purchase Rate(s): Supplier, PO No, GRN No, GRN Date, GRN Status, Batch No, Landing Cost, Unit MRP, Unit Cost, Received Qty, Free Qty, Discount%, CST, CGST, SGST, IGST, Margin, Margin%, Item Unit Name, Box values. Link Print Barcode.

## 6. Status changes and numbers
- PO: saved = "PO Unauthorized" -> Verify (status text stays; "Verified By" filled) -> Authorized = "PO Authorized" / "Authorized". GRN STATUS: "GRN Pending"; "GRNDone" seen on an older PO 26-27/13. PO 26-27/14 was not re-checked after its GRN. Hold, Close PO, Cancel, Modify exist but were not used.
- GRN: unsaved -> saved = **OPEN** (editable, Update/Cancel/Post enabled, no stock change) -> Post GRN = **POST** (stock increases, Cancel/Post disabled, "Posted by" ADMIN).
- Numbers: `YY-YY/n` = financial year / running number. PO 26-27/14; GRN 26-27/14 (same n by coincidence), then 26-27/15. INFER separate sequences. A tester must capture the number from the success message.

## 7. Messages (exact text)
| Text | Type |
|---|---|
| Are You Sure That You Want To Save ? | native confirm (PO), OK/Cancel |
| Record Saved... PO No : 26-27/14 | green banner |
| Do you want to print? | in-page Yes/No (PO) |
| PO Verification Succeeded ! | green |
| PO Unauthorized / PO Authorized | header |
| Authorized Succeeded ! | green |
| Please Add Atleast One Item And Batch Details Before Saving... | red |
| Record Saved with GRN No: 26-27/14 | green |
| Do you want to print ? | in-page Yes/No (GRN) |
| Are you sure want to create new GRN ? | native confirm |
| (GRN POSTED ON DATE: 01/12/2026) | red banner |
| No Record Found. | empty grid |

No confirmation or success text for Post other than the banner was captured.

## 8. Calculations (checked against screen)
Rules: gross = qty x rate; discount = d% x gross; taxable = gross - discount; IGST = g% x taxable; line total = taxable + IGST; line "Charges" = IGST - discount; landing cost = line total / received qty; MRP total = qty x MRP; margin = MRP total - line total; margin % = margin / MRP total.

| Line | Gross | Disc | Taxable | IGST | Total | Charges |
|---|---|---|---|---|---|---|
| Dolonex 20 x 40 | 800 | 40 (5%) | 760 | 38 (5%) | 798 | -2 |
| Rod 30 x 30 | 900 | 0 | 900 | 45 (5%) | 945 | 45 |
| Socket white 20 x 30 | 600 | 0 | 600 | 108 (18%) | 708 | 108 |
| **PO / GRN 14** | 2300 | 40 | 2260 | 191 | **2451** | 151 |
| Coral 50 x 30 | 1500 | 75 (5%) | 1425 | 256.50 (18%) | 1681.50 | 181.5 |
| Plate 30 x 30 | 900 | 0 | 900 | 162 (18%) | 1062 | 162 |
| **GRN 15** | 2400 | 75 | 2325 | 418.50 | 2743.50 -> **2744**, round off 0.5 | |

All match. Also: Dolonex landing 39.90, MRP total 1200, margin 402, 33.50%; per unit 60 - 39.90 = 20.10. Coral Unit Cost Actual 33.63; Plate 35.40; Plate margin 14.60, 29.20%.
- Only IGST appears; CGST/SGST are 0. INFER inter-state GST (supplier state differs); no intra-state case shown.
- Stock: +received qty at **Post**, not at Save (2000 while OPEN, 2020 / 2030 after POST). Free Qty effect not shown.

## 9. Suggested assertions
- Each line: Amount equals the table formula; footer Total Amount = round(sum of lines), Round Off Amt = difference.
- PO 26-27/x appears in GRN's Po. No. search only when Authorized and pending (only the positive side was seen).
- Stock delta: 0 after Save, +qty after Post.
- Save with no batch gives the exact red message.

## 10. Observed anomalies (candidate defects, confirm with BA)
1. Before save, footer Total GST / Tot. Disc show only the last-proceeded line (GST 38, then 45, then 108; disc 40, then 0) although Total Amount is cumulative. After save they are correct (191, 40). For GRN 15: 162 and 0 before, 418.50 and 75 after.
2. Footer "Amount" is taxable value before save (2260) but becomes the grand total after save (2451).
3. GRN loaded from PO shows Total GST 191.00 and Tot. Disc **-40.00** (negative) with all quantities 0.
4. Batch pop-up after charge Save shows Net Effective 760 / Charges -40 (IGST dropped) while the line then shows 798. After changing the rod's expiry the pop-up showed Net 900 / Charges 0, yet the line shows 945.
5. Batch pop-up with qty 0 shows `NaN` in Unit Cost, Unit MRP, Unit Sale Price, Unit Cost Actual (about 20:50).
6. GRN print "Verification" shows Bill Amt. 0.00 and DIFF (2451.00) / (2744.00) although Bill Amount is entered.
7. Older GRN 26-27/13: screen total 2737, Search GRN list shows 2736.0000.
8. Stored item-pop-up "Manufacture" stays PFIZER LIMITED for non-Pfizer items; PO grid also shows it for all lines before reload, only Dolonex after reload.
9. Label typo "Frieght"; status text "Please Add Atleast".

## 11. Unclear points
- Exact behaviour of Save(F9) versus Add To List(F4), and how the item pop-up is closed.
- Whether Post GRN asks for confirmation.
- Whether Verify is mandatory before Authorized; effect of Hold, Unauthorized, Amendment, Close PO.
- Partial receipt, free quantity, over-receipt, duplicate batch or invoice number, expired-date validation: none demonstrated.
- Which fields are enforced on save: only the batch rule was triggered; asterisks are not proof of validation.
- Batch No values were prefilled or typed (Coral/Plate appear filled when the pop-up is first seen).
- GRN Mode/Type options other than CREDIT/GRN.

## 12. Transcript (SAID)
Machine transcription, not checked by ear. "MRT"/"MRP" and "GRM"/"DRN"/"JRN" are mishearings of MRP and GRN; the GRN number heard at 22:27 is wrong (screen: 26-27/15).

Rules the narrator states (not all demonstrated on screen):
- A GRN cannot be created against a PO until the PO is verified and authorised (1:58, 8:50).
- Rate must not exceed MRP (4:10-4:44). No validation message was shown.
- Marked (asterisk) fields are mandatory (3:24, 15:07, 22:07).
- Stock updates only on Post, not on Save (16:29).

- 0:00 Hello everyone, I am going to demonstrate the complete functionality of purchase order to GRM.
- 0:09 So what is purchase order? So purchase order option in inventory is that we create purchase order in order to purchase any item.
- 0:30 So we need to go to inventory module. So after login in HIS, we click on inventory module.
- 0:41 Then we go to select the store. Then we click on proceed button.
- 1:02 After clicking on proceed button, we log in to the store. Then we have to navigate to purchase order page.
- 1:24 So we need to create a purchase order against the item. So here you can see that multiple button is enabled like authorize, save, verify, print, email, search.
- 1:48 So every button has the functionality. So authorize button is used when we save the purchase order.
- 1:58 We save the purchase order, verify it, then we authorize it. Without authorization of any purchase order, we can't create GRM against the purchase order.
- 2:09 So we need to save that purchase order, then after we have to verify, then after we have to authorize that purchase order.
- 2:22 So let's start. We can go step by step to create the purchase order against the item. So see here is the supplier column. We need to select the supplier.
- 2:37 After selecting the supplier, we can click on the add item. So we need to create an item. So we create a purchase order of single item and multiple item.
- 2:53 So after that, see after that clicking on add item button, we redirect on the another page or the add item page. So here we redirected.
- 3:07 On this page, we select the item which we want to create the purchase order of. So I will select an item like this. After selecting the item, we define the quantity of the item.
- 3:24 See every field, not every field, some field has an X-Trix mark. So what does X-Trix mark define? It is a mandatory field. Without selecting or without defining values in the field, we can't proceed by clicking on the add to list button or save button.
- 3:40 So we need to enter the values in this field, in this mandatory field like quantity, rate, unit, delivery date. See another option is the charge option.
- 3:54 So we define GST, discount against the item. If we select the item, then I will tell you how to fill other charges like discount, GST, freight charge, compensation on the behalf of percentage and amount.
- 4:10 So after selecting this item, we define the quantity. After defining the quantity, we define the rate like this. So make sure that the rate should never be greater than MRT.
- 4:27 So we need to verify that the rate will not be greater than MRT. So we will always keep the rate smaller than MRT. After defining MRT, unit O2 will come. How will unit O2 come?
- 4:44 So we define unit in the item master page. Then after defining the delivery date, we need to select the field which is mandatory. We need to define the value.
- 5:01 Then we will define the discount percentage. After that, I will click on the add to list button. So you can see that if we select the add to list button, the item disappears.
- 5:20 So that item is not disappeared. That item is added to the list. Added to the grid rate. That item has been binded to the list. This item has been binded to the list of purchase orders.
- 5:33 See one item we have added to the list. So as same as it is, we need to select multiple items which will create the purchase order of the item. Like this, we will select the quantity. We will define the rate.
- 5:50 we will define MRP like this same as we will click on add to list button
- 6:00 as we will click on add to list button, the item we selected will bind in this list grid
- 6:08 same as it is we will click on third item
- 6:12 so you can select that another item and we need to define the quantity of this item rate
- 6:22 of this item MRP earlier I already told you so we need to verify that the rate will be
- 6:30 Okay so we need to click on add to list button then click on save button.
- 6:47 So after that clicking on save button here we can see that that page where we are defining
- 6:55 the item that we dialed to the main page that is purchase order page, so the items we selected
- 7:05 3 items and the 3 items the main is Dolanek, tubular and socket white the same item will
- 7:13 come here and will bind in the green list after that we need to click on save button
- 7:20 I have already told you that when you have saved the unique purchase order number, it doesn't generate
- 7:26 without creating that unique purchase order number, we can't verify or we can't authorize, right?
- 7:32 so after that we can clear, we have to click on save button
- 7:37 so the system will ask you, are you sure that you want to save?
- 7:42 then we have to click on OK button
- 7:44 as we click on OK button, a unique purchase order number will be created
- 7:49 See the purchase order number is 26/27-14 is the unique number of this purchase order.
- 7:59 So if you want if you want to print that purchase order which we have created or generated so
- 8:04 we can click on the yes button and that print will generated and see we can see that the
- 8:11 purchase order numbers supplier which we have selected against the item see the purchase
- 8:18 order status is not yet authorized right so the system is giving those status the PO unauthorized
- 8:25 so if after the verifying the print page then we have to cut this page and we have to go to
- 8:32 go to the search page so we will click on the search page the purchase order we have saved
- 8:37 we will select that purchase order because we need to verify so we need to select that purchase order
- 8:45 so you can see that the purchase order is still unauthorized
- 8:50 so we need to click on verify
- 8:51 without verify we can't authorize
- 8:53 so first we need to click on verify button
- 8:56 then authorize
- 8:59 as we click on authorize button
- 9:01 a pop-up message will appear at the bottom of the screen
- 9:04 authorize succeeded
- 9:06 it means our purchase order is authorized
- 9:10 so if we want to see whether the purchase order is authorized or not, we will click on the view button
- 9:16 then we will click on the same button and then see
- 9:21 the date is mentioned and the time is also mentioned against the purchase order
- 9:25 the supplier which I have selected is already appearing here
- 9:30 Let's see, first we saw created by's name, admin was coming but the name of verified was coming on the authorize column.
- 9:40 So we just wrote authorize and the status changed from authorize to authorize.
- 9:44 We can verify also this here.
- 9:48 Then what we will do is in the purchase order we are going to create GRN, means good receipt note.
- 9:56 When any item comes to a particular institution, when we receive it, what we receive in return is called a good-received note.
- 10:10 So we have to go to the purchase menu and in the purchase menu we have to find out the GRN page.
- 10:16 See the GRN page is a pair here.
- 10:18 If we click on the gRN page, as soon as we click on the gRN page, we will jump on the page.
- 10:25 So this one is the gRN page.
- 10:27 See, you can see that the multiple buttons and multiple options of the field are there.
- 10:31 So each field and the options of the button has different meanings.
- 10:35 Like, if we want to create a gRN against the pure purchase order,
- 10:42 we will click on the hyperlink of the DRN and click on the "Purchase Authorize" button
- 10:48 to create a DRN for the purchase order
- 10:52 so we will click on the purchase order hyperlink
- 10:58 as soon as we click on it, the purchase order will be pending
- 11:02 we have given a pending PO filter
- 11:05 it means that we have not created a DRN for the PO yet
- 11:09 then we can check here the same purchase order page is open here
- 11:19 so we will select the purchase order number
- 11:22 then see the items we selected in the purchase order will appear on the screen
- 11:32 So, we can't save without defining the batch and expiry on the multiple fields.
- 11:39 Without defining the expiry due to batch against the item, we can't save the purchase against the GRN number.
- 11:49 See, if we want to test that system is giving a right pop-up alert message or not without defining the batch number expiry,
- 11:58 so we can see that alert message.
- 12:01 If we want to check, what will be the pop-up, if we click on Save button and click on Ok button
- 12:19 Here system pops up, please add at least one item and bad detail before saving
- 12:24 System is telling us to add bad detail and one item
- 12:30 so we will click on the add batch icon
- 12:34 as soon as we click we will be redirected to the other page
- 12:38 for example batch number, expiry date, receive point 80, MRP unit cost
- 12:45 we will have to fill
- 12:46 so every item has a unique batch number expiry date
- 12:52 so we have to define a batch number in the item's engine
- 12:57 see the quantity receive quantity is appearing so this receiving number and unit cost is coming
- 13:07 from where?
- 13:08 the purchase order which we have made, the quality of the purchase order is already being
- 13:13 filled here, value is being defined here then we need to add the charges so we have defined
- 13:20 the batch number, filled the expiry date, received quantity, unit cost, MRP, after filling we
- 13:27 Click on the charges plus icon. As you click here you can see the GST, the round term, the charges you want to apply, the items you want to apply.
- 13:37 So we will click on the save button. After clicking on the save button, the system will automatically calculate the unit cost, MRP, unit sale price, actual price.
- 13:52 After clicking proceed button, we can verify that the green highlight is appear on that
- 14:05 one item.
- 14:06 So we can see a green gold highlight on one item.
- 14:13 It means that we have defined the charges, batches and spirits against the items correctly.
- 14:22 The system will green mark them.
- 14:24 We will apply the same as it is on the other item.
- 14:27 Batch number, spirited.
- 14:33 We are getting the same quantity already because I told you earlier that we are making a GRINT against the purchase order.
- 14:40 as it is same, we have defined it correctly so it is marked as green
- 14:44 on the second item also green is highlighted
- 14:47 on the third item we will define the same as it is
- 14:55 then we will click on proceed button
- 14:57 same green will be highlighted on the item list
- 15:02 then often we need to define the delivery order number
- 15:07 That's because some of the fields are marked as mandatory, so we need to put a value on it.
- 15:15 Without filling the mandatory field, we cannot click on the save button.
- 15:22 So before clicking on the save button, we need to fill the mandatory field.
- 15:27 voice number, remarks, after filling all the fields we have to click on save button
- 15:39 without click on saving button we won't get this unique GRA number
- 15:45 we get the unique number from the system for this item
- 15:55 If you want to print that GRN number, you have to click on the Yes button.
- 16:01 The system will display the GRN in the description or the information against the item page.
- 16:10 After we find this, we need to cut this. Then we need to click on the New button.
- 16:17 In our inventory, we have two processes - save and post.
- 16:24 You can see on the post gearing button that the post gearing button is enabled.
- 16:29 Without clicking on the post gearing button, the stock of our item will not generate.
- 16:38 So we have saved it, we haven't posted it.
- 16:43 Without posting, our items won't get updated in the stock.
- 16:49 So we need to click on GRN number because we have saved GRN.
- 16:54 That means GRN unique number has been generated by the system.
- 16:57 So we will click on hyperlink here.
- 17:00 So we can see the status is open.
- 17:04 Against the GRN, this is GRN number.
- 17:06 So if you want to verify the current stock and after the posting the JRN number the stock
- 17:28 will update or not.
- 17:29 we have to check or verify it
- 17:31 then we have to copy the stock of the item
- 17:35 after copying, we have to verify the current stock before the post
- 17:40 so we will go to the utility
- 17:42 there is a page in the utility menu
- 17:44 we have to click on item while stock
- 17:47 after clicking on item while stock
- 17:49 we have to copy the same item from the search box of item name
- 17:54 which we have done in the post
- 17:56 we have to click on that item
- 17:58 and verify which store is the stock of closing balance
- 18:03 so we have logged in from medical store
- 18:05 so medical store is appearing
- 18:07 and in medical store current stock is 2000
- 18:09 so 2000 is this
- 18:11 then we will post
- 18:13 and verify that
- 18:15 after posting
- 18:17 the quantity of GRN we are creating
- 18:19 that quantity has not been added
- 18:21 to current stock
- 18:23 so now we will make GRN
- 18:25 of 20 quantity
- 18:27 See, we have to click on post jrn so that the stock will update on the current stock.
- 18:35 The jrn posted date is generated and the jrn is posted.
- 18:41 So if we want to verify the stock, we will go to the same utility menu, click on item
- 18:50 So this is the functionality of purchase order and again as a purchase order we are generated
- 19:11 the GRN, right?
- 19:15 So the second functionality is that we are not going to select any purchase order, we
- 19:22 create a GRN without selecting a full purchase order.
- 19:27 So we have to create a GRN without selecting the purchase order.
- 19:32 Right?
- 19:33 Same process will be done.
- 19:34 What will be the process?
- 19:35 We will go to the purchase order menu, we will go to the purchase menu and we will have
- 19:41 a GRN page.
- 19:42 We will click on the GRN page.
- 19:43 click on the jrm page
- 19:45 as we click on the jrm page
- 19:47 so first of all we need to
- 19:49 select the supplier
- 19:51 supplier is mandatory
- 19:53 so
- 19:55 we will select the supplier
- 19:57 after selecting the supplier
- 19:59 we will select an item
- 20:01 in search space we will select an item
- 20:03 see
- 20:05 we
- 20:07 selected 16 ab socket
- 20:09 i told you before
- 20:11 As i told you before, we can change the number of items from 1 to 25 and we can also change the GRN
- 20:19 Now we are creating a GRN Direct
- 20:22 Direct means without selecting any PO we are going to generate a GRN
- 20:29 We will select one more item
- 20:33 After selecting one more item, see the item that we have selected has been binded in this list
- 20:40 So after that, we will click on the batch, we will click on the batch and then select the file ID.
- 20:51 So you can see that the receive quantity is now zero.
- 20:55 So we will fill the receive quantity.
- 20:57 We will define the unit cost.
- 21:00 We will define the MRT.
- 21:02 We will click on charges.
- 21:05 then we will define the charges after applying this call
- 21:10 see the system is calculated as unit receipt quantity, unit free quantity, unit cost quantity
- 21:15 by its own calculation we have calculated the receipt quantity lining cost of every item
- 21:21 then after same process we will apply it in second item
- 21:25 we will define the dash number, we will define it in spirea
- 21:33 click on charges and then we will proceed
- 21:39 we will get green highlight against the item
- 21:44 it means we have put the correct expiry date and we have put the right one
- 21:49 we have defined it correctly
- 21:51 you can also see that we don't select any pre-purchase order number
- 21:55 we are going to generate a GRN against the item
- 21:59 After that, we need to define all mandatory fields in voice number like this.
- 22:07 We need to define and put the value on the remark field also because the remark field is mandatory.
- 22:14 After filling all the mandatory fields or defining against the item every section.
- 22:21 so we will click on save button
- 22:24 click on save button and a unique GRI number will be generated
- 22:27 GRI number is 26-50
- 22:32 there is our unique GRI number which we are going to generate without any collecting PO
- 22:38 we are not going to select any PO, we are going to generate GRI
- 22:41 so as I told earlier, we will also verify the stock of an item
- 22:45 so we will copy the same item
- 22:47 Now we will check the current stock and after posting how much it will be
- 22:51 Without posting, the item will not be updated in our current stock
- 22:55 So we have selected the item
- 22:57 I will go to utility
- 22:59 Here we get the stock of our item
- 23:01 We can see the global stock
- 23:03 We can see the stock of multiple stores
- 23:05 The stock of the item we have to create
- 23:09 Which we have made in JRN
- 23:11 We will check the current stock
- 23:13 We have logged in from the medical store
- 23:16 and medical stock is 2000
- 23:21 then we will go to the purchase order menu and go to the jrmin page
- 23:25 we will select the jrmin that we have saved
- 23:35 we have made jrmin of these two items, to verify we will copy it and we will verify it
- 23:43 When we click on the post button, it means that the current stock has been updated.
- 23:51 If we want to see the print after the post, then we can also see the GRN number, store, supplier name, the item which we have selected against the GRN.
- 24:07 See the GRN is a without PO right.
- 24:14 So after that we can verify so the item was stock say how many 30 item quantity update
- 24:24 here in stock may through the GRN be the 30 is updated.
- 24:30 So these all are the functionality of the GRN without PO GRN with PO thank you.
