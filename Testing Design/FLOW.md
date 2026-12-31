# Inventory end-to-end flow (from the four walkthrough recordings)

Built from video frames. Speech coverage is partial. The recordings are from other servers, so none of this is yet confirmed on 10.0.7.7:847. Detail: `video-notes/`.

This replaces the guessed drafts in `inventory_test_flows.pen` and `inventory_purchase_clicks.excalidraw`.

```mermaid
flowchart TD
    A[Login > Inventory > Choose Store] --> P1
    A --> D1
    A --> W1
    A --> O1
    A --> J1

    subgraph PUR["1. Purchase"]
        P1[PO Indent: Save] --> P2[Post] --> P3[Approve] --> P4[PO From Requisition: Generate PO]
        P4 --> P5[PO: rate, Save] --> P6[Verify] --> P7[Authorize]
        P7 --> P8[GRN: batch, expiry, invoice, Save] --> P9[Post GRN]
    end

    P9 --> S[(Stock goes up)]

    subgraph DEP["2. Department issue"]
        D1[Dept Indent: Save] --> D2[Post] --> D3[Approve quantity]
        D3 --> D4[Issuing store: Raise Department Issue] --> D5[Post]
        D5 --> D6[Requesting store: Receipt From Store, Acknowledge]
    end

    S --> D4

    subgraph RET["3. Supplier return"]
        J1[By GRN, or manual item add] --> J2[Status Type, Reason, Save] --> J3[Post]
    end

    subgraph OPN["4. Opening balance and adjustment"]
        O1[Add item and quantity] --> O2[Save] --> O3[Post]
    end

    subgraph WO["5. Work order"]
        W1[Supplier, line, Save] --> W2[Authorize] --> W3[Tick Work Closed, update]
    end

    S --> J2
    J3 --> SD[(Stock goes down)]
    O3 --> SA[(Stock up, or down for Issue/Deduct)]
```

## Checks the automation can assert
- Line total = (qty x rate - discount) + GST.
- Stock changes on Post, not on Save.
- Every Save returns a document number that later steps search for.

## Rules the narrator states (PO and GRN recording; machine transcript, confirm with the business analyst)
- A GRN cannot be created against a PO until the PO is verified and authorised.
- Rate must not exceed MRP. No message for this is shown in the video, so it needs its own test.
- Fields marked * are mandatory.
- Stock updates only when the GRN is posted, not when it is saved.
