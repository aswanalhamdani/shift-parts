# Shift Parts | Aswan Alhamdani

[Launch the storefront](https://aswanalhamdani.com/lab/) · [See the benchmarks](https://aswanalhamdani.com/lab/results) · [Portfolio](https://aswanalhamdani.com/) · [Automated checks](https://github.com/aswanalhamdani/shift-parts/actions)

**What happens when a payment matches but the ERP loses a refundable deposit?** Shift Parts follows one order from vehicle selection to fulfillment. It holds the order if the ERP drops a deferred charge, even when the payment total matches.

| Decision | Rule |
| --- | --- |
| Vehicle compatibility | A known mismatch requires confirmation. Missing fitment blocks purchase. |
| Variant pricing | The sample dealer discount applies only to merchandise. |
| Deposit handling | The deposit follows the parent quantity. An eligible deferral remains on the order. |
| Fulfillment | Release only after a single matching receipt. Investigate timeouts before retrying. |

[Business rules](engine.js) · [29 automated tests](rules.test.js) · [CI workflow](.github/workflows/verify.yml) · [Release guide](release.md)

Independent simulated automotive storefront prepared with AI assistance for the portfolio. It uses fictional catalog, trade prices, orders and ERP responses. It contains no employer source or live services. The dealer tier demonstrates repricing only. A production system must authenticate trade access and enforce pricing and inventory server-side.

## Run
Open index.html or serve this folder with python3 -m http.server 8000 --bind 127.0.0.1 and visit http://127.0.0.1:8000/. A browser origin with storage enabled is required for saved vehicles across visits. Only the garage is saved. Reset demo clears it. The cart lasts for the page session.

## Review a transaction
Choose the pump scenario. Increase quantity to two. Expect $400. Defer both deposits. Expect $320 now and $80 outstanding. Switch to another truck. Keep the mismatch warning or choose the original truck to resolve it. Simulate checkout and compare a matching receipt with a lost deferred deposit. Open the transaction inspector. Select New order to clear the cart.

## Architecture
store.js renders catalog, variants, quote, review and receipt. engine.js derives deposit lines from parent quantities. Monetary values are integer cents. Matching an ERP response requires a single receipt, matching reference, currency, account, totals, line identity and deferred deposits. A timeout does not authorize a second write. This model compares one synthetic order at a time. It has no durable queue, real authorization, tax calculation, inventory reservation or payment.

## Reproduce
Use Node 24. No npm install is required.

    node --test rules.test.js
    node bench.js
    node stage.js

Open browser.html through the local server on a disposable test origin. It resets the sample garage. Four PASS lines are expected. For page timings use a copy of the index page with timing.js included as a script at the end of the head. Read LAB from the console. Repeat three times at each width and take the median. See results.html for environment limits.

## Delivery
Use a topic branch and the PR template. CI runs unit checks and creates a staging artifact with timings. Browser regression and review are manual gates. Never promote a failed or unreviewed artifact. See release.md in the source tree. No deployment credentials are required.
