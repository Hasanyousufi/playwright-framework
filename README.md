# Playwright Automation Framework

A production-grade test automation framework built with **Playwright + TypeScript**, designed for UI, API, and end-to-end testing. Architected after the patterns used by senior SDET teams at US-based companies — POM, fixtures, env-based configs, Allure reporting, and GitHub Actions CI built in.

---

## Highlights

- **TypeScript-only**, strict mode, with path aliases
- **Page Object Model** with a typed `BasePage` and per-feature page classes
- **Fixtures** for dependency injection of page objects, API client, and logger
- **Environment-aware** configs (qa / staging / prod) sourced from `.env`
- **Reusable utilities**: a typed `ApiClient` (wrapping Playwright's `APIRequestContext`), waits, screenshot/Allure attachments, data generators, structured logger
- **Reporting**: Playwright HTML + Allure
- **Failure artifacts**: screenshots, video, and trace on failure
- **CI/CD**: GitHub Actions workflow runs the full matrix on chromium / firefox / webkit
- **Demo target**: [saucedemo.com](https://www.saucedemo.com/) with a complete E2E purchase flow

---

## Tech Stack

| Layer | Tool |
|---|---|
| Test runner | `@playwright/test` |
| Language | TypeScript (strict) |
| Reporting | Playwright HTML, Allure |
| Env management | dotenv |
| CI/CD | GitHub Actions |
| Lint | ESLint + `@typescript-eslint` |

---

## Folder Structure

```
playwright-framework/
├── tests/
│   ├── ui/                     # focused UI specs (placeholder for future suites)
│   ├── api/                    # API template specs (skipped — see "API testing" below)
│   │   ├── auth.api.spec.ts
│   │   └── users.api.spec.ts
│   └── e2e/
│       └── purchase-flow.spec.ts   # full saucedemo purchase journey
│
├── pages/                      # Page Object Model
│   ├── base.page.ts
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   ├── cart.page.ts
│   └── checkout.page.ts
│
├── fixtures/
│   └── test-fixtures.ts        # extends Playwright's test with POM + ApiClient + logger
│
├── config/
│   ├── env.config.ts           # selects env at runtime
│   ├── qa.env.ts
│   ├── staging.env.ts
│   └── prod.env.ts
│
├── utils/
│   ├── api.utils.ts            # typed ApiClient (the API framework layer)
│   ├── logger.utils.ts
│   ├── wait.utils.ts
│   ├── screenshot.utils.ts
│   └── data.utils.ts
│
├── test-data/
│   ├── login.data.ts
│   ├── users.data.ts
│   └── payment.data.ts
│
├── constants/
│   ├── routes.ts
│   ├── messages.ts
│   └── timeouts.ts
│
├── scripts/
│   ├── global-setup.ts
│   └── global-teardown.ts
│
├── reports/                    # generated (gitignored)
│   ├── playwright-report/
│   └── allure-results/
│
├── auth/                       # storage-state cache (gitignored)
├── .github/workflows/playwright-ci.yml
├── playwright.config.ts
├── tsconfig.json
├── package.json
└── .env
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (CI uses 20)
- npm 9+

### Install

```bash
npm install
npx playwright install
```

### Configure environment

Copy `.env.example` to `.env` (one is already provided for the saucedemo demo):

```bash
cp .env.example .env
```

The defaults point at saucedemo.com and use its public test credentials (`standard_user` / `secret_sauce`).

---

## Running Tests

| Command | What it does |
|---|---|
| `npm test` | Runs the full suite across all browsers |
| `npm run test:ui` | Runs UI specs only |
| `npm run test:api` | Runs API specs (template specs are skipped by default) |
| `npm run test:e2e` | Runs the saucedemo purchase E2E |
| `npm run test:headed` | Runs with browser UI visible |
| `npm run test:debug` | Runs in Playwright debug mode (`PWDEBUG=1`) |
| `npm run test:chromium` | Chromium only |
| `npm run test:firefox` | Firefox only |
| `npm run test:webkit` | WebKit only |
| `npm run typecheck` | TypeScript strict-mode check |
| `npm run lint` | ESLint over `.ts` files |

### Switching environments

```bash
TEST_ENV=staging npm test
TEST_ENV=prod npm run test:e2e -- --project=chromium
```

---

## Reporting

### Playwright HTML report

```bash
npm test
npm run report
```

### Allure report

```bash
npm test
npm run allure:generate
npm run allure:open

# or, in one step:
npm run allure:serve
```

> Allure CLI is bundled via `allure-commandline`. If you prefer the global install, run `npm i -g allure-commandline`.

On failure, traces, videos, and full-page screenshots are written under `test-results/`.

---

## API Testing

The API layer is **framework-ready scaffolding**. A typed `ApiClient` (`utils/api.utils.ts`) wraps Playwright's `APIRequestContext` with:

- All HTTP verbs (`get`, `post`, `put`, `patch`, `delete`)
- Auto JSON parsing with generic typing: `apiClient.get<MyType>(...)`
- Auto request/response logging with timing
- Default headers + optional bearer token from `API_AUTH_TOKEN`
- Pluggable request and response interceptors

To start writing real API tests:

1. Set `API_BASE_URL` in `.env`
2. Open `tests/api/auth.api.spec.ts` or `users.api.spec.ts`
3. Replace placeholder paths/payloads with your real endpoints
4. Remove `.skip` from the `test.describe` block

Example:

```ts
const response = await apiClient.post<{ token: string }>('/auth/login', {
  data: { username: 'qa@example.com', password: 'secret' },
});
expect(response.status).toBe(200);
expect(response.body.token).toBeTruthy();
```

---

## Current Test Coverage

This initial scaffold ships with one fully-implemented test:

- **`tests/e2e/purchase-flow.spec.ts`** — saucedemo: login → add to cart → checkout → confirmation, with screenshot attachments at each step.

The `tests/api/*.spec.ts` files are template specs (skipped) demonstrating the `ApiClient` usage pattern. Add narrower UI specs under `tests/ui/` as the suite grows.

---

## CI/CD

GitHub Actions workflow at `.github/workflows/playwright-ci.yml`:

- Triggers on push, PR, and manual dispatch
- Matrix across `chromium`, `firefox`, `webkit`
- Runs `npm ci` → installs browsers → typechecks → runs Playwright
- Uploads Playwright HTML report, Allure results, and on-failure traces/videos as artifacts (14-day retention)

---

## Architectural Notes

- **POM** keeps locators inside page classes; tests never reach into the DOM directly.
- **Fixtures** inject page objects per-test, so specs read like business steps.
- **Env layering** (`config/*.env.ts`) lets the same suite run against qa / staging / prod without code changes.
- **Constants** and **test-data** are isolated for reuse and easy maintenance.
- **`ApiClient`** can be reused inside UI tests (e.g. seed data via API, then validate in UI).

---

## Demo Application

This framework targets [saucedemo.com](https://www.saucedemo.com/). Test credentials are public:

```
Username: standard_user
Password: secret_sauce
```

Feel free to point `BASE_URL` at any other application — the only saucedemo-specific code lives in the `pages/` and `tests/e2e/` files.
