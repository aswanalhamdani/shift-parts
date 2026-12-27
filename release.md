# Delivery and recovery
This is a reference workflow for the demo. It does not describe a former employer's pipeline.

1. Branch from main, write the failing test, change the rule, and submit a PR with the before and after result.
2. Review changed rules and data exposure. CI verifies syntax, tests, timings and staging assets. A reviewer runs browser.html, checks keyboard focus and compares the guided scenario to the expected balances.
3. Tag the approved commit. Keep the previous approved archive. Stage only the allowlisted files in a clean folder. Verify the navigation links when embedding in a portfolio.
4. Require explicit approval before promoting a production upload. No automated production push is configured.
5. Roll back if the wrong SKU is accepted, a deposit is lost, or an essential page fails. Restore the previous complete deployment, including matching HTML and scripts. Recheck totals and ERP holds. Document the failure and add a regression test before another release.
