# Inventory automation: plan and status (30 Dec 2026)

**Blocker:** from about 16:55 the test server serves HIS Version 26 to the Admin user. All tests target the classic screens.

| Flow | Test code | Result |
|---|---|---|
| Requisition Save, Post, Approve (INV-001 to 003) | Written | Passed through Test Studio on classic, before the switch and before the file split. Not rerun since |
| Generate PO, Verify, Authorize, GRN, Post GRN (INV-004 to 008) | Written (`flows/purchase.ts`) | **Never run.** Exploration on classic worked end to end |
| Department requisition, issue, receipt | Not written | Exploration: Save, Post, Approve worked; Issue blocked on V26 |
| Adjustment, supplier return, work order | Not written | Exploration: adjustment and return worked; work order saved and authorised, close untested |
| Negative cases | Not written | |

## Records left by exploration
- Purchase: PO 26-274, GRN 26-275 posted. "1 MODULAR PLATE" Central Store stock 20 to 30.
- Stock: adjustment 26-271 (+5) and return 26-274 (-5) on PARACIP-500 batch 1212, net 0. Work orders 26-272 (authorised, open), 26-273, 26-274.
- Department: requisition 26-27/2 (approved, not issued).

## Findings to review (not yet reproduced by a test)
1. PO Save is refused with "Approval Level not Define Or Wrong!!" at amount 1180; 118 saved. Probably approval setup.
2. Setting a PO rate without typing (as a paste would) left the old totals on screen. Not saved.
3. Save pressed while Remarks was still posting back did nothing (seen once).
4. Supplier dropdown lists suppliers twice.
5. Receipt adjustment added stock to a batch that expired on 17/09/2026.
6. Approval screen: Filter says "PO Indent not found..." for an indent that Search opens.
7. Version 26: Department Issue page returns an empty response; landing page menu items open a blank page.
8. PO and GRN pages raise `$ is not defined` (a jQuery file fails to load).

## Exploration scripts with working control IDs
`/private/tmp/claude-501/s/903221433650/scratchpad/agent-{purchase,stock,department}` (temporary storage; password removed).

## Version 26 results (2026-12-30, Test Studio run a9494208)
Report: `Inventory_V26_Test_Report.pdf`. Result: 3 PASS, 4 FAIL, 5 BLOCKED. This replaces any earlier "V26" notes above.

| Case | Result | Finding |
|---|---|---|
| INV-000 menu | FAIL | V26 top menu opens a blank `Default.aspx` |
| INV-009 V26 requisition Save | FAIL | NullReference: V26 grid lacks `lblREFNO`, `lblPREFDate`, `lblLASTSTATUS`, `txtRemarksGv`. Grid also has no Quantity column (`POIndent.aspx.cs` hides columns by index) |
| INV-001..003 classic requisition | PASS | Screens opened by address |
| INV-004 V26 PO Save | FAIL | NullReference, cause not identified. Grid has no requisition number. Classic PO screen loads none of the generated items, so no workaround |
| INV-005..008 | BLOCKED | Need INV-004. Purchase steps after PO Save have never run |

Not automated: department, stock (`flows/department.ts`, `flows/stock.ts` are empty), negative cases.

Watch live: Settings > "Watch automation live" (`portal/run-display.mjs`). Per computer, not shared in the snapshot.
