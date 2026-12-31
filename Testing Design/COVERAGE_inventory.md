# Inventory coverage (2026-12-30)

Sources: user manual `vineet_test.pdf` (45 sections that are screens or screen actions) and the four notes in `video-notes/`.
This says what has been tested. Which screens open on Version 26 has **not** been swept yet: the server became unreachable.

## Manual sections
| State | Count | Sections |
|---|---|---|
| Automated, has a result | 5 | 4.2 Purchase Order, 4.4 PO From Requisition, 7.2 PO Requisition, 7.3 PO Requisition Status, 12 Change Store |
| Check written, no result yet | 5 | 4.3 GRN, 4.5 Supplier Return, 4.7 Work Order, 4.8 Opening Bal./Adj, 7.5 Department Requisition |
| Opened by hand only, not test evidence | 3 | 5.2 Dept Issue from Requisition (V26 page blank), 7.6 Dept Requisition Status, 8.2 Item Wise Stock |
| Never touched | 32 | 4.1, 4.6, 5.1, 5.3, 5.4, 5.5, 6.1 to 6.8, 7.1, 7.4, 8.1, 8.3, 8.4, 9.1 to 9.4, 10, 11, 13 to 19 |

## Video flows
| Video flow | State |
|---|---|
| PO requisition: save, post, approve | Automated (classic screen; V26 Save fails) |
| Purchase order: create | Automated, blocked by V26 Save error |
| Purchase order: verify, authorise. GRN against PO, post, check stock | Written, never run |
| GRN without PO | Not automated |
| Supplier return (with and without GRN) | One rejection check only, no result yet |
| Stock adjustment | Two rejection checks only, no result yet |
| Opening balance | Not automated |
| Work order: create, authorise, close | One rejection check only, no result yet |
| Department requisition: post, approve, issue, receive | One rejection check only, no result yet |
