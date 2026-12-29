# Shift Parts | Architecture and operating decisions

[Overview](../README.md) · [Verification](verification.md) · [Release governance](../release.md)

## 1. Runtime and responsibilities

| Module | Responsibility | State / boundary |
| --- | --- | --- |
| `engine.js` | Fictional catalog, fitment, filtering, integer-cent quote, receipt and deferred-deposit matching | Pure rules and fixtures |
| `store.js` | Browser UI, variants, cart, vehicle, dealer tier, checkout and receipt inspector | In-page cart; saved sample garage in localStorage where supported |
| `guide.js` | Guided scenarios | Local UI |
| `ops.js` | Single-order inventory ledger, queue, reference write guard, hold and recovery | In memory; reset on reload |
| `view.js` | ERP recovery dashboard | Calls ledger actions/state |
| `bench.js`, `checks.js`, `stage.js` | Local microbenchmark, smoke limits, coverage gate and staging allowlist | No deployment |

The storefront compares fictional receipts. The operations dashboard is a separate state machine illustrating timeout recovery. It does not receive an actual storefront order.

## 2. Transaction control

```mermaid
sequenceDiagram
    participant Shopper
    participant Store as Storefront UI
    participant Rules as Rule engine
    participant Sim as Synthetic ERP
    Shopper->>Store: Choose vehicle and item
    Store->>Rules: fit / filter
    Rules-->>Store: Fits, universal, mismatch or unconfirmed
    Shopper->>Store: Select quantity and deferral
    Store->>Rules: quote(cart, truck, defer, dealer)
    Rules-->>Store: Payable order + deferred lines + warnings
    Shopper->>Store: Confirm mismatch if applicable
    Store->>Rules: reconcile(quote, response mode)
    Rules->>Sim: Construct synthetic response
    Sim-->>Rules: Receipt(s) or no acknowledgment
    Rules->>Rules: Validate identity, amounts, lines and obligations
    alt Exactly one matching receipt and matching obligations
        Rules-->>Store: matched — release decision
    else Invalid, missing, duplicate, mismatch or lost deposit
        Rules-->>Store: hold decision
    end
```

For the fictional F10 pump, merchandise is $160 and a refundable deposit is $40 per unit. Two units cost $400 before deferral. If eligible deposits are deferred, payable value becomes $320 and outstanding value is $80. Quantity changes regenerate the deposit lines; a standalone core line is rejected. The sample dealer discount affects merchandise only.

Integer-cent arithmetic avoids decimal currency rounding in the fixtures. Real money calculations also need validated bounds, tax/rounding rules and server-side price authorization.

## 3. Ambiguous acknowledgment and recovery

```mermaid
flowchart TD
    A["Sync fictional catalog and revision"] --> B["Submit unique order reference"]
    B --> C{"Response scenario"}
    C -->|Correct| D["Record once; decrement stock"]
    C -->|Timeout after write| E["Receipt exists; queue acknowledgment recovery"]
    C -->|Offline before write| F["No receipt; queue recovery"]
    C -->|Wrong SKU| G["Receipt mismatch; hold"]
    E --> H{"Lookup original reference"}
    F --> H
    H -->|Present| I["Recover existing receipt; no replay"]
    H -->|Absent| J["Retry once with same key"]
    D --> K{"Receipt matches order?"}
    I --> K
    J --> K
    G --> L["Operator repair"]
    L --> K
    K -->|Yes| M["Ready for fulfillment"]
    K -->|No| N["Hold"]
    M --> O["Duplicate request blocked"]
```

Initial sample stock is 12 and order quantity is two. Successful recovery leaves stock at 10 with one write. Timeout requires one submission because the receipt already exists; offline requires a second attempt but still only one write. This is deterministic state-transition evidence, not a distributed exactly-once guarantee.

## 4. Production design extension (proposed, not implemented)

| Area | Requirement before real launch |
| --- | --- |
| Source of truth | Versioned catalog and fitment ownership; authoritative price, availability and deposit rules |
| Authorization | Authenticate retail/dealer identity server side; restrict ERP writes to least-privilege service accounts |
| Reliability | Durable idempotency key and outbox/queue; atomic ledger update; retry with backoff after reference reconciliation |
| Integrity | Validate normalized SKU, money bounds, tax, shipping, currency, quantity, liability and unique line identity |
| Exceptions | Route inconsistent records to review with auditable trace identifiers |
| Delivery | Staging and UAT; security and integration checks; approved release; tested rollback of compatible artifacts |
| Observability | Track missing acknowledgments, replay suppression, reconciliation age, queue failures and inventory variance without personal data |

See [decisions.md](../decisions.md) for existing architecture decisions. Performance results are fixture measurements; no production service-level objective is asserted.
