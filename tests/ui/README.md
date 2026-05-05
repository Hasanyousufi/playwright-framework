# UI Tests

This folder is reserved for focused UI specs (e.g. `login.spec.ts`, `dashboard.spec.ts`).

The current scaffold ships with a single full E2E test under `tests/e2e/purchase-flow.spec.ts`,
which exercises the same login and dashboard pages. Add narrower UI specs here as the suite grows —
the page objects in `pages/` and the fixtures in `fixtures/test-fixtures.ts` are ready to consume.
