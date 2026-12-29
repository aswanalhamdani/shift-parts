# Shift Parts | Reproducible verification evidence

[Overview](../README.md) · [Architecture](architecture.md) · [CI history](https://github.com/aswanalhamdani/shift-parts/actions)

## Candidate verification — December 28, 2026 (Eastern)

Executed locally with Node.js v24.24.0 on Linux x64. Baseline repository commit: [d4e102e](https://github.com/aswanalhamdani/shift-parts/commit/d4e102eb7c61e20585c859a9d99fe290c05745ea). The candidate extends the test files and documentation/CI only; application source is unchanged.

| Domain checks | Baseline | Candidate |
| --- | ---: | ---: |
| Node test cases passed | 41/41 | **54/54** |
| Line coverage | 100.00% | 100.00% |
| Branch coverage | 95.76% | **97.60%** |
| Function coverage | 100.00% | 100.00% |

Coverage is aggregated only over `engine.js` and `ops.js`. It does not cover the user interface, network infrastructure, or a merchant implementation. A named test can contain multiple assertions; counts are test cases, not customer transactions.

### Rule-to-evidence traceability

| Requirement | Example direct assertion | Result |
| --- | --- | --- |
| Compatibility | Missing vehicle blocks vehicle-specific purchase, explicit universal remains eligible | Pass |
| Deposit derivation | Two deferred F10 pumps and one F11 produce $560 payable + $80 deferred; each obligation has parent quantity | Pass |
| Price tier isolation | Two deferred dealer-priced F10 pumps are $288 payable and $80 deferred | Pass |
| Reconciliation | Reordered receipt lines match; extra zero-value line or duplicate SKU cannot release | Pass |
| Liability | Lost deferred line holds even with equal payable total | Pass |
| Reference recovery | Timeout with existing receipt recovers without another write; offline requires one keyed retry | Pass |
| Exception handling | Wrong SKU stays held until repair; repair cannot perform another inventory write | Pass |
| State integrity | Post-order catalog sync and account change cannot alter submitted price or revision | Pass |

### Reproduce the candidate checks

```sh
node --check engine.js && node --check ops.js && node --check store.js && node --check view.js
node --test --experimental-test-coverage --test-coverage-include=engine.js --test-coverage-include=ops.js rules.test.js ops.test.js
node bench.js > current-run.json
node stage.js
```

All commands completed successfully in the local review. Staging ran both test suites, coverage thresholds, timing gates, the 90-combination historical trial dataset integrity check and staged HTML asset-link validation.

## Fresh local benchmark (synthetic fixtures)

101 recorded samples per operation after warm-up. The filter benchmark expands the 18 fixture products to 18,000 rows. Quote and reconciliation use batched computations, reported in milliseconds per operation.

| Operation | Median ms | p95 ms | Smoke limit (p95 ms) |
| --- | ---: | ---: | ---: |
| Filter fixture catalog | 1.96883 | 4.98488 | 30 |
| Compute quote | 0.00032 | 0.00342 | 0.2 |
| Reconcile mismatched receipt | 0.00407 | 0.01058 | 1 |

All smoke limits passed on that run. Timing is machine-specific; these are local JavaScript microbenchmarks, not page load time, customer traffic, ERP latency, or a production SLA. Repeat with `node bench.js` for the current environment.

The existing [performance dataset](../performance-results.json) contains 90 combinations across tested modes, widths, catalog sizes and five passes each. It was measured on the portfolio version before repository paths were flattened. Open `run.html` through local HTTP for a new browser batch; for separate page timings use the original `timing.js` measurement approach described in [results.html](../results.html). Do not extrapolate historical transfer counts to current deployment.

## Browser evidence and limitations

The unchanged baseline commit has successful published GitHub Actions runs:

- [Storefront checks](https://github.com/aswanalhamdani/shift-parts/actions/runs/52192249931)
- [Browser and accessibility checks](https://github.com/aswanalhamdani/shift-parts/actions/runs/52192249809)

The browser suite checks checkout, lost-deposit hold, successful release and duplicate suppression at 390px and 1440px, plus seven axe accessibility rules. The browser suite was not independently rerun on the local candidate. The new candidate requires a fresh GitHub Actions run after approval to publish. This is not a full accessibility-conformance audit or production assurance.
