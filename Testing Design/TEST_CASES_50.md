# Miracle Inventory: 50 test cases
Every case starts from the Inventory home page with Central Store chosen. Sign-in happens once per run and is not part of any case.

| ID | Test case | What it does | Expected |
|---|---|---|---|
| INV-101 | PO Requisition: Add Item with nothing entered is refused | Add Item with nothing entered is refused | The rule in the title holds |
| INV-102 | PO Requisition: Save with no item is refused | Save with no item is refused | The rule in the title holds |
| INV-103 | PO Requisition: an item picked but not added is pointed out | an item picked but not added is pointed out | The rule in the title holds |
| INV-104 | PO Requisition: an unknown requisition number gives a message | an unknown requisition number gives a message | The rule in the title holds |
| INV-105 | PO Requisition: a posted requisition cannot be changed | a posted requisition cannot be changed | The rule in the title holds |
| INV-106 | PO Requisition: adding the same item twice asks to replace it | adding the same item twice asks to replace it | The rule in the title holds |
| INV-107 | PO Approval: an approved requisition is locked | an approved requisition is locked | The rule in the title holds |
| INV-108 | PO Approval: approving with nothing ticked is refused | approving with nothing ticked is refused | The rule in the title holds |
| INV-109 | PO Approval: approving more than requested is refused | approving more than requested is refused | The rule in the title holds |
| INV-110 | PO From Requisition: Generate PO without a supplier is refused | Generate PO without a supplier is refused | The rule in the title holds |
| INV-111 | PO From Requisition: Generate PO with no line ticked is refused | Generate PO with no line ticked is refused | The rule in the title holds |
| INV-112 | Purchase Order: saving an empty order is refused | saving an empty order is refused | The rule in the title holds |
| INV-113 | Purchase Order: adding a blank line is refused | adding a blank line is refused | The rule in the title holds |
| INV-114 | Purchase Order: MRP below the rate is refused | MRP below the rate is refused | The rule in the title holds |
| INV-115 | GRN: saving an empty GRN is refused | saving an empty GRN is refused | The rule in the title holds |
| INV-116 | Stock Adjustment: issuing more than the stock is refused | issuing more than the stock is refused | The rule in the title holds |
| INV-117 | Stock Adjustment: MRP below the rate is refused | MRP below the rate is refused | The rule in the title holds |
| INV-118 | Supplier Return: saving without a supplier is refused | saving without a supplier is refused | The rule in the title holds |
| INV-119 | Work Order: saving a blank order is refused | saving a blank order is refused | The rule in the title holds |
| INV-120 | Department Requisition: requesting from your own store is refused | requesting from your own store is refused | The rule in the title holds |
| INV-121 | A requisition line with quantity 0 is refused | Pick an item, type quantity 0, press Add Item | No line is added |
| INV-122 | A requisition line with a negative quantity is refused | Pick an item, type quantity -5, press Add Item | No line is added |
| INV-123 | A requisition line with letters as quantity is refused | Pick an item, type quantity abc, press Add Item | No line is added |
| INV-124 | A quantity without an item is refused | Type a quantity with no item, press Add Item | "Item not selected" is shown |
| INV-125 | Markup in Remarks does not crash PO Requisition | Type markup in Remarks, press Save | A message, not a server error |
| INV-126 | GRN screen opens | Open GRN (Good Receipt Notes) | The screen shows its content, no error |
| INV-127 | Receipt From Store screen opens | Open Receipt From Store | The screen shows its content, no error |
| INV-128 | IPD Issue / OP Sale screen opens | Open IPD Issue | The screen shows its content, no error |
| INV-129 | IPD Return screen opens | Open IPD Return | The screen shows its content, no error |
| INV-130 | OP Return screen opens | Open OP Return | The screen shows its content, no error |
| INV-131 | OP Return Direct screen opens | Open OP Return Direct | The screen shows its content, no error |
| INV-132 | Bill Settlement screen opens | Open Bill Settlement | The screen shows its content, no error |
| INV-133 | OP Return Approval screen opens | Open OP Return Approval | The screen shows its content, no error |
| INV-134 | PO Requisition ROL screen opens | Open PO Requisition- ROL | The screen shows its content, no error |
| INV-135 | Dept Requisition ROL screen opens | Open Dept Requisition- ROL | The screen shows its content, no error |
| INV-136 | Dept Requisition Status screen opens | Open Dept Requisition Status | The screen shows its content, no error |
| INV-137 | Item Wise Stock screen opens | Open Item Wise Stock | The screen shows its content, no error |
| INV-138 | Modify Batch Details screen opens | Open Modify Batch Details | The screen shows its content, no error |
| INV-139 | Consignment Indent Ack screen opens | Open Consignment Indent Ack | The screen shows its content, no error |
| INV-140 | Dashboard screen opens | Open PO Requisition | The screen shows its content, no error |
| INV-141 | Returnable Item Part: saving an empty form is refused | Open Returnable Item Part, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-142 | Quotation Received Rate Entry: saving an empty form is refused | Open Quotation Received Rate Entry, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-143 | Request For Quotation: saving an empty form is refused | Open Request For Quotation, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-144 | Opening Balance / Adjustment: saving an empty form is refused | Open Opening Bal./Adj., press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-145 | Department Issue: saving an empty form is refused | Open Department Issue, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-146 | Department Consumption: saving an empty form is refused | Open Department Consumption, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-147 | IPD Return: saving an empty form is refused | Open IPD Return, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-148 | Dept Requisition: saving an empty form is refused | Open Dept Requisition, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-149 | Consignment Receiving: saving an empty form is refused | Open Consignment Receiving, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
| INV-150 | Consignment Return: saving an empty form is refused | Open Consignment Return, press Save with nothing filled in | A message refuses it; no crash, nothing saved |
