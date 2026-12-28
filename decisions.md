# Architecture decisions · Release 38

## 01 · Query before retry
A timeout can mean a lost acknowledgment or a failed write. Resolve by original reference, retry once only on confirmed absence, and require uniqueness at the receiver. The demo serializes one order in memory. A real worker also needs a durable queue, concurrency controls and bounded retry policy.

## 02 · Keep deferred value separate
A payment can match while the ERP loses a refundable obligation. Compare the deferred lines separately and stop fulfillment on mismatch. This is an illustrative accounting control, not a live payment integration.

## 03 · Measure before changing delivery
The 6,000-row catalog showed similar filter costs across three delivery models at 390 pixels. First evaluate server-side selection and smaller rendered result pages. Do not extrapolate local transfer or latency to production.

## Release notes
Added a guided storefront, one-order ERP simulator, three technical notes, 90 raw trials, a browser runner, ERP coverage and performance gates. The staged artifact is a preview. Rollback restores the last approved release as a unit. See release.md for the checklist.
