# Miracle HIS / Inventory / WORK ORDER: walkthrough notes for E2E automation

Sources: contact sheets `sheets/wo/s-01..s-10` (all read), full frames `wo/f-NNNN.jpg`, transcript `wo-fixed.srt`.
Time: frames are 5 s apart, so "t=2:45" means the frame at that second. An action happened between the previous frame and that one.
Tags: **SEE** = on screen, **SAID** = transcript, **INF** = inference.
No patient data, staff names, passwords, tabs or bookmarks are recorded.

## 1. Actors and roles
- SEE: one login, user ADMIN, group ADMINISTRATION, does everything including Authorize (t=1:15 to 4:30).
- SEE: the search grid has `Approval Required = L1`, plus `Authorized By` and `Approved Upto` columns (both blank throughout) (t=3:20).
- INF: authorization is level-based and may need a separate right. No separate approver is shown or mentioned.

## 2. Preconditions and master data
- App: `http://172.16.4.73:400` (main HIS) and `:402` (Inventory/Pharmacy). Plain HTTP, internal IP (SEE).
- Login values (SEE, t=1:15): User ADMIN, password (not recorded), Facility `Accord Superspeciality Hospital`, Group `ADMINISTRATION`, EntrySite `Accord Hospital`.
- Store: `Central Drug Store IP` (another option partly visible: `ER STORE`) (t=1:25).
- Supplier: `AAA PHARMATRADE PVT LTD` (t=1:55).
- Department: `BILLING` (t=2:15).
- Work Order Type: `Repair` (t=2:25).
- IGST rate: `5.00` (t=2:30).
- Facility on the order: `Accord Superspeciality Hospital`, the only option shown (t=2:40).
- App date on the recording: 01/12/2026 17:34. INF: DD/MM/YYYY (1 Dec 2026), because the search From date is 21/11/2026.
- Versions: Inventory `Ver# 21.26.02.01`; main page `Ver# CB25.02.17.71.3` (partly cut off).

## 3. Screens and URL paths
| # | Screen | URL (SEE) |
|---|---|---|
| S0 | Receipt From Store (where the video starts) | `:402//Pharmacy/ReceiptFromStore.aspx?MPG=P328&...` |
| S1 | Old login page | `:402/Login.aspx?ReturnUrl=%2floginNew.aspx` |
| S2 | Login (the one that worked) | `:400/LoginNova.aspx?ReturnUrl=%2f` |
| S3 | Home, left module menu | `:400/default.aspx?irtrf=...` |
| S4 | Change Store | `:402/Pharmacy/ChangeStore.aspx` |
| S5 | Open Transactions | `:402/Pharmacy/Transaction/OpenTransactions.aspx?redirect=1` |
| S6 | Work Order | `:402//Pharmacy/PurchaseOrder/WorkOrder.aspx?MPG=P816&irtrf=&OP=...` |
| S7 | Search Work Order (modal on S6) | same URL as S6 |

INF: the query string carries session and permission context, so automation should navigate by menu and not deep-link.

Purchase menu items (SEE, t=0:45): Returnable Item Part, Purchase Order, GRN (Good Receipt Notes), PO From Requisition, Supplier Return, Quotation Entry, Work Order, Opening Bal./Adj.

## 4. Flow
The login and store steps below are the successful path. Before it (t=0:00 to 1:10) the video shows Receipt From Store, the Purchase menu, then S1 showing `Username/Password you entered is incorrect` (t=0:55).

### A. Navigate
1. (t=1:15) Open `:400` login. Enter user and password, choose Facility, Group, EntrySite. Click **LOGIN**.
2. (t=1:20) Left Menu > **Inventory**.
3. (t=1:25) Change Store: **Select Store** `Central Drug Store IP` > **Proceed**.
4. (t=1:30) On Open Transactions: **Purchase** > **Work Order**.
5. (t=1:35) Work Order opens: empty form, one blank grid row, date prefilled.

### B. Create
6. (t=1:55) **Supplier** = AAA PHARMATRADE PVT LTD. The field then greys out; CGST and SGST disappear by t=2:00, leaving IGST only.
7. (t=2:00 to 2:05) **Description** = `Raw materail` (spelled that way on screen).
8. (t=2:10 to 2:15) **Department** = BILLING.
9. (t=2:15) **Rate** = 22.
10. (t=2:20) **Quantity** = 20. **Discount per unit** = 10 with the `%` radio selected (the default).
11. (t=2:25) **Work Order Type** = Repair.
12. (t=2:30) **IGST** = 5.00.
13. (t=2:35) **Approval No.** = `basyd87we`; **% Completed Remark** = `testing`.
14. (t=2:40) **Facility** = Accord Superspeciality Hospital.
15. (t=2:45) Click **Add Description**. Grid row 1 fills, entry fields clear, **PO Upload** (Choose file) appears.
16. (t=3:00) Click **Save**.
17. (t=3:05) Message `Record Saved... Work Order No : 26-276` (green) and popup `Do you want to print ?` with **Yes** / **No**. Click **No**.
18. (t=3:10) Click **New**. The form resets, but at this frame the remark `testing` and the Facility are still filled; they are blank at t=3:15.

### C. Search and authorize
19. (t=3:15) Click **Search** (top centre).
20. (t=3:20) Modal shows row: WCA No 11, Order No 26-276, Order Date 01/12/2026 5:36PM, AAA PHARMATRADE PVT LTD, BILLING, 415.80, `Open`, `Unauthorized`, Approval Required L1.
21. (t=3:25) Row loads on S6 (INF: via the **Select** link). Header `Unauthorized`; buttons Authorize, Search, New, Cancel, Modify, Print.
22. (t=3:30 to 3:35) Click **Authorize**. Message `Authorize Succeeded !`. The button becomes **Unauthorize**; **Modify** and **Add Description** are greyed. The header still reads `Unauthorized`.

### D. Close the work order
23. (t=3:40 to 3:45) Blank form again.
24. (t=3:50) The order is loaded again, **Authorize** is shown (not Unauthorize), and **Work Closed** is ticked. INF: it was unauthorized in between; that click is not captured. How it was reloaded is not captured.
25. (t=4:00) INF: click **Modify** (click not captured). Message `Record Updated... Work Order No : 26-276` and the print popup.
26. (t=4:05) Blank form; click **Search**.
27. (t=4:10 to 4:15) With **Is Closed** unticked, no order is listed (one empty row, Net Amount 0.00).
28. (t=4:20 to 4:25) Tick **Is Closed**. SAID: click **Filter** (t=4:04 to 4:33). Row shows `Close`, `Unauthorized`, Order Date 01/12/2026 **5:37PM**, 415.80.
29. (t=4:30) Back on a blank Work Order form. Video ends.

## 5. Fields
### 5.1 Work Order form (`*` as shown on screen)
| Label | Mand. | Type | Example / default |
|---|---|---|---|
| Work Order No + **GO** | no | textbox | system value `26-276` |
| Work Order Date | no `*` | date textbox | 01/12/2026; greyed on a saved order |
| Work Closed | no | checkbox | unticked |
| Work Order Type | * | dropdown `[ Select ]` | Repair (other options never shown) |
| Supplier | * | combo `[ Select ]` | AAA PHARMATRADE PVT LTD |
| Department | * | combo `Select` | BILLING |
| PO Upload | no | file input | "No file chosen"; appears after Add Description |
| Description | * | textarea | Raw materail |
| Rate | * | textbox | 22 |
| UNIT | no | dropdown `[ Select ]` | left unselected |
| Uploaded Bill | no | dropdown + **Download**, **Del** | `Select Document` on a saved order |
| Discount per unit | no | textbox + radios `%` / `Amount` | 10, `%` |
| Quantity | * | textbox | 20 |
| Delivery Date / Start Date / End Date | no | date textboxes | not used |
| Approval No. | no | textbox | basyd87we |
| Approval Date | no | date textbox | not used |
| % Completed Remark | no | textbox | testing |
| CGST / SGST / IGST | no | dropdowns | IGST 5.00; CGST and SGST hidden after supplier selection |
| Facility | no `*` | combo `Select` | Accord Superspeciality Hospital |

Department options partly visible (t=2:10): 2ND FLOOR A/B/C/D BLOCK, 3RD FLOOR A & B BLOCK, 3rd Floor Block C and D, 5th C Block, ... ACCORD, Accord IVF Department, Admin Department, Ambulance, Anesthesia, AUDIOLOGY, AYURVEDA (list scrolls).

Grid tabs: **Work Order**, Remark, Term and Condition(s), General Term(s), Warranty/AMC/CMC Term(s) (the last four are never opened).
Grid columns: Sno, Description, UNIT, Quantity, Rate, Disc. on, Discount Amount, Discount Perc.(%), Service Tax, CGST, SGST, IGST, Net Amount, Select (link), Delete (red X icon). Select and Delete are not exercised.
Toolbar: Search, New, Cancel, Save (new record) or Modify (saved record), Print, Authorize/Unauthorize (saved record). Cancel and Print are not exercised.

### 5.2 Search Work Order modal (t=3:20, 4:20)
- Filters: Order No. (text); Supplier (`[ ALL ]`); From (21/11/2026); To (01/12/2026); Is Closed (checkbox); Net Amount (text); Department (`Select`); Authorization (`ALL`); Status radios **Active** (default) / **Cancel**.
- Buttons: **Filter**, **Clear Filter**, window pin/refresh/close icons.
- Columns: Select, WCA No, Order No, Order Date, Supplier, Department Name, Net Amount, Is Closed, Authorization, Authorized By, Approval Required, Approved Upto.

### 5.3 Login and Change Store
- LoginNova: user, password, Facility, Group, EntrySite; **LOGIN**, **CLEAR**.
- Change Store: `Select Store *` combo; **Proceed**.

## 6. Messages and popups (exact)
| Text | When |
|---|---|
| `Record Saved... Work Order No : 26-276` | after Save (t=3:05) |
| `Do you want to print ?` [Yes] [No] | after Save and after update (t=3:05, 4:00); an in-page panel, INF not a native dialog |
| `Authorize Succeeded !` | after Authorize (t=3:35) |
| `Record Updated... Work Order No : 26-276` | after the Work Closed update (t=4:00) |
| `Username/Password you entered is incorrect` | old login page only (t=0:55) |

No validation message for the Work Order form is shown anywhere.

## 7. Status changes
| Step | Authorization | Is Closed | Evidence |
|---|---|---|---|
| Saved | Unauthorized | Open | SEE t=3:20 |
| Authorize | authorized (INF from the message and Unauthorize button; grid value never shown) | not shown | t=3:35 |
| Loaded again | Unauthorized | tick set, not yet saved | t=3:50 |
| Updated | Unauthorized | Close | SEE t=4:20 |

## 8. Calculations (verified against the grid, t=2:45)
- Gross = 20 x 22.00 = 440.00
- Discount = 10% of 440.00 = **44.00** (matches Discount Amount; Discount Perc. 10)
- Taxable = 440.00 - 44.00 = 396.00
- IGST = 5% of 396.00 = **19.80** (matches)
- CGST 0.00, SGST 0.00
- Net = 396.00 + 19.80 = **415.80** (matches the grid and the search result)

INF: tax is charged after discount. The `Amount` discount mode is not demonstrated, so it is unknown whether an amount is per unit or per line.

## 9. Rules the speaker states
The speech is Hinglish and the transcription is rough; these are paraphrases.
- A work order is created to formally initiate and track manufacturing, assembling, repairing or processing of products and items (0:10).
- Path: Inventory module > select store > Purchase menu > Work Order (0:27 to 0:54, repeated 1:20 to 1:35).
- Some fields are mandatory and some are not (1:43).
- The work order is raised against a supplier (1:50).
- Discount can be defined, e.g. 10%, as amount or percentage (2:18).
- GST is applied if needed (2:28).
- Approval number is not mandatory (2:32).
- Add Description binds the item into the grid (2:47 to 2:56).
- Save creates the work order number (3:03).
- Clicking Authorize authorizes the order (3:34).
- When the work against an authorized order is done, the work order is closed (3:38).
- On the Search page, to see how many orders are closed, use Filter (4:04).

## 10. Automation notes (INF)
- Capture the order number from the save message with a regex such as `Work Order No : (\d+-\d+)`. Do not hard-code 26-276.
- Assert grid values using the formulas in section 8.
- Wait for the reload after choosing Supplier and after Add Description, because the layout changes.
- Set Description and Rate after Supplier.
- To find a closed order in Search, tick Is Closed and click Filter. Also assert it is absent with Is Closed unticked (observed at t=4:10, assuming Filter or the default load applies).
- Set search From/To relative to the order date.
- Verify DOM ids live; none are visible in the video.
- Use a non-production environment: saving, authorizing and closing create real records.

## 11. Unclear points and questions for the BA
1. Must a work order be authorized before it can be closed? The speech implies it (3:38), but the recorded close happens in the Unauthorized state.
2. The header reads `Unauthorized` right after `Authorize Succeeded !`. Stale label or defect? (t=3:35)
3. Unauthorize, reloading the order and the Modify click are not captured (t=3:35 to 4:00).
4. What does L1 / Approved Upto mean, and are there L2+ levels or a separate approver?
5. Do CGST/SGST hide because of the supplier's state (interstate)? Not explained.
6. Full option lists for Work Order Type, UNIT and IGST are not shown.
7. Are Work Order Date and Facility mandatory despite having no `*`?
8. What validations and messages apply to empty mandatory fields, zero or negative values, discount over 100%, or bad dates?
9. Purpose of `WCA No` (11) is not explained.
10. Can a closed order be reopened, modified or authorized?
11. Are multiple grid lines allowed? Only one is shown. Are Department and Type per order or per line?
12. Transcript gaps: repetition loops remain at about 0:54 to 1:20, 1:59 to 2:15 and 3:10 to 3:34, and nothing is transcribed for 3:50 to 4:04. Speech there is unknown and should be re-checked by ear.
