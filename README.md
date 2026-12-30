# Shift Parts — Ecommerce transaction architecture

Original project by Aswan Alhamdani — [AswanAlhamdani.com](https://aswanalhamdani.com/) · [ORCID iD](https://orcid.org/0009-0004-0637-9135)

[![DOI 10.5281/zenodo.25810267](https://zenodo.org/badge/DOI/10.5281/zenodo.25810267.svg)](https://doi.org/10.5281/zenodo.25810267)

**Aswan Alhamdani · Ecommerce Technology & Engineering Leadership**

[Interactive storefront](https://aswanalhamdani.com/lab/) · [ERP recovery simulator](https://aswanalhamdani.com/operations/) · [Portfolio](https://aswanalhamdani.com/) · [CI history](https://github.com/aswanalhamdani/shift-parts/actions)

[![Storefront checks](https://github.com/aswanalhamdani/shift-parts/actions/workflows/verify.yml/badge.svg)](https://github.com/aswanalhamdani/shift-parts/actions/workflows/verify.yml)
[![Browser checks](https://github.com/aswanalhamdani/shift-parts/actions/workflows/browser.yml/badge.svg)](https://github.com/aswanalhamdani/shift-parts/actions/workflows/browser.yml)

## The engineering challenge

How can a complex automotive storefront preserve vehicle compatibility, price-tier rules and refundable deposit obligations through order reconciliation — including when an ERP acknowledgment is missing or a receipt is wrong?

Shift Parts models that transaction from product discovery to fulfillment. It is an **independent, browser-based portfolio simulation prepared with AI assistance**. All products, stock, prices, orders and ERP responses are fictional. No employer source, live API, payment, merchant account or customer data is included.

| Commercial risk | Demonstrated engineering control |
| --- | --- |
| Incompatible vehicle-specific orders | Explicit compatible, mismatch, universal and unconfirmed states; unconfirmed fitment blocks purchase in the demo |
| Lost or incorrect refundable deposits | Derived deposit lines follow parent quantity; eligible obligations remain distinct when deferred |
| Dealer pricing leakage into refundable value | Sample trade repricing affects merchandise only |
| Incorrect fulfillment | Receipt comparison checks reference, account, currency, totals, unique line identities, quantities, unit values and separate deferred obligations |
| Duplicate inventory deduction following an ambiguous response | Separate single-order recovery simulator checks the original reference before a retry and blocks duplicate writes |

## Architecture at a glance

```mermaid
flowchart LR
    UI["Storefront UI<br/>store.js"] --> Rules["Fitment · filter · quote<br/>engine.js"]
    Rules --> Packet["Synthetic order packet<br/>payable + deferred lines"]
    Packet --> ERP["Simulated ERP response"]
    ERP --> Gate{"Receipt + deposit<br/>reconciliation"}
    Gate -->|Matched| Release["Release decision"]
    Gate -->|Invalid, missing or mismatch| Hold["Hold for review"]
    LedgerUI["Recovery dashboard<br/>view.js"] --> Ledger["In-memory ledger<br/>ops.js"]
    Ledger --> Recovery["Reference lookup / bounded retry"]
    Recovery --> Stock["Single stock deduction"]
```

The two simulations share a design principle but are not wired together as a live integration. Read the [architecture and decision flows](docs/architecture.md), [decision record](decisions.md) and [release governance](release.md).

## Explore the working examples

| Demo | Try it | Evidence in the sample |
| --- | --- | --- |
| [Transaction flow](https://aswanalhamdani.com/lab/) | Choose the pump, add two units, defer eligible deposits, then select a lost-deposit receipt. | $400 payable before deferral; $320 due now and $80 deferred after. The lost-deposit response yields a hold despite a matching payable total. |
| [ERP recovery](https://aswanalhamdani.com/operations/) | Synchronize, simulate timeout, retry, then replay the reference. | The sample order deducts two units once; the retry resolves the existing receipt and duplicate write is blocked. |
| [Catalog performance](https://aswanalhamdani.com/performance/) | Compare the three delivery models and catalog sizes. | [Raw local trial dataset](performance-results.json); measured on the portfolio version before path flattening. |
| [Engineering notes](https://aswanalhamdani.com/studio) | Review fitment, deposit, recovery and performance decisions. | [Decision record](decisions.md) and [delivery checklist](release.md). |

Values above are simulated operating examples, not company commercial results.

Use the [12 automotive checkout tests](https://aswanalhamdani.com/notes/checkout-tests) to review a vehicle change, a missing deposit or a duplicate retry. The downloadable CSV includes space for actual results. Some cases require a separate test store.

## Reproduce locally

Requires Node.js 24 for documented coverage and staging gates. Python 3 is optional for a local static server. No application package installation is required for core tests.

```sh
node --test --experimental-test-coverage --test-coverage-include=engine.js --test-coverage-include=ops.js rules.test.js ops.test.js
node bench.js > current-run.json
node stage.js
python3 -m http.server 8779 --bind 127.0.0.1 --directory staging
```

Open http://127.0.0.1:8779/ for the staged demo and `operations-index.html` for the recovery simulator. Alternatively, serve the repository root for `browser.html` (four viewport checks). Reset demo clears the saved sample garage; the cart is page-session-only. Browser/accessibility CI installs Playwright Chromium and axe-core separately; see [browser workflow](.github/workflows/browser.yml).

## Verification and delivery

| Check | Evidence |
| --- | --- |
| Rules and transaction contracts | [rules.test.js](rules.test.js) |
| ERP recovery and intermediate-state regressions | [ops.test.js](ops.test.js) |
| Coverage and repeatable staging | [stage.js](stage.js) |
| Local performance smoke gates | [bench.js](bench.js) · [checks.js](checks.js) |
| Browser behavior and selected accessibility rules | [browser.html](browser.html) · [ui.py](ui.py) · [Actions](https://github.com/aswanalhamdani/shift-parts/actions) |
| Reproducible test report and scope | [Verification report](docs/verification.md) |

The staging gate requires 95% line coverage and 90% branch coverage across two rule modules; these are test constraints, not production guarantees. Review, approval and a previous approved artifact are required before promotion. No automated website deployment is configured.

## Production boundary

This is a single-order, in-memory demonstration. A merchant implementation still requires authenticated pricing, authoritative server-side fitment and checkout validation, durable idempotency keys, atomic inventory/reservation, concurrent worker controls, payment/tax handling, secure integrations, observability and reconciliation. A passing synthetic test does not verify a production platform or customer outcomes.

**More work:** [Commerce Lab](https://github.com/aswanalhamdani/commerce-lab) · [AswanAlhamdani.com](https://aswanalhamdani.com/)

## License

Original code and documentation are covered by the [Aswan Alhamdani Visible Attribution License 1.0](LICENSE). Keep the linked credit visible in modified and hosted versions. The bundled DM Sans fonts retain their [SIL Open Font License](OFL.txt).
