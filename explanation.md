# Playwright Automation Framework — Deep Dive & Interview Guide

This document is a **walkthrough of every moving part** in this framework. It is meant to be read top-to-bottom once so that you understand how the framework works end-to-end, and then used as a reference when you prepare for SDET / QA Automation interviews.

> If a section is too detailed on first read, that is intentional. Skim it, then come back later when you actually need the depth.

---

## Table of Contents

1. [Framework Overview](#1-framework-overview)
2. [Folder Structure Explained](#2-folder-structure-explained)
3. [Execution Flow — What Happens When You Run `npm test`](#3-execution-flow--what-happens-when-you-run-npm-test)
4. [Page Object Model (POM)](#4-page-object-model-pom)
5. [Fixtures](#5-fixtures)
6. [Test Files](#6-test-files)
7. [Configuration & Environments](#7-configuration--environments)
8. [Utilities](#8-utilities)
9. [Constants & Test Data](#9-constants--test-data)
10. [Reporting](#10-reporting)
11. [CI/CD with GitHub Actions](#11-cicd-with-github-actions)
12. [How I Would Explain This Framework in an Interview](#12-how-i-would-explain-this-framework-in-an-interview)
13. [15 Common Interview Questions & Answers](#13-15-common-interview-questions--answers)
14. [Commands Reference](#14-commands-reference)

---

## 1. Framework Overview

### What this framework is built for

This is a **production-grade test automation framework** that supports three styles of testing in a single project:

- **UI testing** — driving a real browser to validate front-end behavior
- **API testing** — hitting backend endpoints directly and asserting on responses
- **End-to-end (E2E) testing** — full user journeys that stitch UI and (optionally) API together, e.g. *"a user logs in, adds a product, checks out, and sees a confirmation."*

Think of it as the kind of repo a senior SDET would set up on day one of joining a new team — clean architecture, environment switching, reporting, CI baked in, and ready to scale from 5 tests to 5,000.

### Why Playwright + TypeScript?

**Why Playwright over Selenium / Cypress:**
- **Built for modern web apps** — auto-waits for elements, network, and animations; far less flakiness than raw Selenium
- **Cross-browser** — Chromium, Firefox, and WebKit out of the box (no separate drivers)
- **Same API for UI and API** — `page.goto(...)` for browsers, `request.fetch(...)` for HTTP calls, both first-class
- **Powerful debugging** — built-in trace viewer, video, screenshots, time-travel debugger
- **Speed** — runs tests in parallel by default, headless or headed

**Why TypeScript over plain JavaScript:**
- **Catches bugs at compile time** instead of in CI — a typo on a page-object method blows up before the test even runs
- **Autocomplete & refactor support** in any modern editor — change a method name in `LoginPage` and TS instantly tells you every test that broke
- **Self-documenting code** — types act as living documentation (`UserCredentials`, `ApiResponse<T>`, `EnvConfig`)
- **Industry standard** — almost every senior automation role in the US lists TypeScript

### Testing layers supported

| Layer | Folder | What it tests |
|---|---|---|
| UI | `tests/ui/` | Single-page or single-feature behavior (e.g. login form validation) |
| API | `tests/api/` | REST endpoints — status, body, schema, side-effects |
| E2E | `tests/e2e/` | Multi-page user journeys end-to-end |

The framework currently ships with **one fully-implemented E2E test** (the saucedemo purchase flow) plus **API template specs** that are intentionally skipped. The infrastructure for UI specs is ready — you just drop new `.spec.ts` files into `tests/ui/`.

---

## 2. Folder Structure Explained

```
playwright-framework/
├── tests/                          # all test files live here
│   ├── ui/                         # focused UI specs (placeholder)
│   ├── api/                        # API template specs (skipped by default)
│   └── e2e/                        # end-to-end user journeys
│
├── pages/                          # Page Object Model classes
├── fixtures/                       # custom Playwright test fixtures
├── config/                         # environment configuration (qa/staging/prod)
├── utils/                          # reusable helpers (api client, logger, waits, etc.)
├── test-data/                      # static + generated test data
├── constants/                      # routes, messages, timeouts (no magic strings)
├── scripts/                        # global setup / teardown
│
├── reports/                        # generated reports (gitignored)
├── auth/                           # cached login state (gitignored)
├── test-results/                   # failure artifacts (gitignored)
│
├── .github/workflows/              # GitHub Actions CI pipeline
│   └── playwright-ci.yml
│
├── playwright.config.ts            # Playwright runner configuration
├── tsconfig.json                   # TypeScript compiler configuration
├── package.json                    # npm scripts + dependencies
├── .env / .env.example             # environment variables
├── .gitignore
├── .eslintrc.json
└── README.md
```

### `tests/`
The **only place where actual test cases live**. Sub-folders separate concerns so you can run just one layer (`npm run test:ui`) without dragging the others along.

- `tests/ui/` — narrow specs that exercise a single page or feature in isolation
- `tests/api/` — REST endpoint tests using the framework's `ApiClient`
- `tests/e2e/` — full user-journey scenarios that simulate a real user

### `pages/`
**Page Object Model classes.** Every page in the application gets its own file with:
- **Locators** — selectors for every element the test needs to interact with
- **Actions** — high-level methods like `login(user)`, `addItemToCart(item)`, `proceedToCheckout()`

Tests **never** see raw selectors or `page.click('#some-id')` — they call business-meaningful methods.

Files in this project:
- `base.page.ts` — abstract parent class with common helpers
- `login.page.ts`, `dashboard.page.ts`, `cart.page.ts`, `checkout.page.ts` — saucedemo screens

### `fixtures/`
**Dependency-injection layer for tests.** `test-fixtures.ts` extends Playwright's built-in `test` so that every spec gets ready-to-use `loginPage`, `dashboardPage`, `apiClient`, `logger` etc. without manually creating them.

### `config/`
**Environment management.**
- `env.config.ts` — picks the right env based on `process.env.TEST_ENV`
- `qa.env.ts`, `staging.env.ts`, `prod.env.ts` — typed config objects per environment

### `utils/`
**Reusable, framework-level helpers** that any test or page can use:
- `api.utils.ts` — the `ApiClient` (HTTP wrapper)
- `logger.utils.ts` — structured logger with timestamps and tags
- `wait.utils.ts` — explicit wait helpers
- `screenshot.utils.ts` — attach screenshots/JSON to Allure reports
- `data.utils.ts` — random emails, strings, numbers, IDs

### `test-data/`
**Static and generated test data**, kept separate from logic:
- `login.data.ts` — credentials
- `users.data.ts` — payload shapes for API tests
- `payment.data.ts` — checkout form data

### `constants/`
**Single source of truth for "magic" values:**
- `routes.ts` — every URL path
- `messages.ts` — error/success strings shown in the UI
- `timeouts.ts` — named timeout values

### `scripts/`
**Lifecycle hooks for the entire test run:**
- `global-setup.ts` — runs **once** before any tests (env logging, dir creation, optional pre-auth)
- `global-teardown.ts` — runs **once** after all tests finish

### `reports/`, `auth/`, `test-results/`
All **generated** at runtime; all **gitignored**.

### `.github/workflows/playwright-ci.yml`
**The CI pipeline.** Runs on every push and pull request — installs dependencies, installs browsers, executes the suite across chromium/firefox/webkit, and uploads reports.

### Why this structure scales

- **Layered concerns** — pages, tests, data, utilities, and config never mix. Adding a new page doesn't force you to touch tests; adding a new test doesn't force you to touch pages.
- **No duplication** — locators live in **one** page class; if a button's selector changes, you fix one file.
- **Plug-and-play environments** — switching from QA to staging is `TEST_ENV=staging npm test`. No code edits.
- **Add a feature, add a folder** — new product area? Drop a new page object and a new spec. The structure already accommodates it.

---

## 3. Execution Flow — What Happens When You Run `npm test`

This is the most interview-worthy section. Walk through it slowly.

### Step 1 — `package.json` script
`npm test` runs the `"test"` script, which is just:
```json
"test": "playwright test"
```
That delegates to the Playwright runner.

### Step 2 — Playwright loads `playwright.config.ts`
The runner finds `playwright.config.ts` at the project root. Important things it reads:
- **`testDir: './tests'`** — where to look for `.spec.ts` files
- **`timeout`** — pulled from `getConfig().timeout` (env-specific)
- **`reporter`** — list of reporters (HTML, list, Allure)
- **`use`** — defaults applied to every test (baseURL, screenshot/video/trace policies, headless/slowMo)
- **`projects`** — chromium, firefox, webkit (the matrix)
- **`globalSetup` / `globalTeardown`** — paths to lifecycle scripts

### Step 3 — `getConfig()` resolves the environment
`playwright.config.ts` calls `getConfig()` from `config/env.config.ts`:
1. `dotenv` loads `.env` into `process.env`
2. `getConfig()` reads `process.env.TEST_ENV` (defaults to `'qa'`)
3. Returns the matching object: `qaEnv`, `stagingEnv`, or `prodEnv`
4. That object provides `baseURL`, `apiBaseURL`, `timeout`, `credentials`

### Step 4 — `global-setup.ts` runs once
Before *any* test starts:
- Logs the environment ("Running on QA, base URL = https://www.saucedemo.com")
- Creates `reports/`, `auth/` directories if missing
- (Optional) pre-authenticates and saves storage state

### Step 5 — Playwright discovers tests and creates workers
- Playwright scans `tests/**/*.spec.ts`
- Spawns multiple worker processes (parallelism)
- Each worker runs tests in an isolated browser context

### Step 6 — Each test loads its fixtures
When a spec uses `test(...)` from `fixtures/test-fixtures.ts`, Playwright sees the fixtures the test asks for and instantiates them in order:

```ts
test('user can complete a purchase', async ({ loginPage, dashboardPage, cartPage, checkoutPage, logger }, testInfo) => { ... })
```

For *that test*, Playwright:
1. Creates a fresh `Page` (built-in fixture)
2. Calls the `loginPage` fixture → `new LoginPage(page)`
3. Calls `dashboardPage` → `new DashboardPage(page)`
4. ... and so on for each requested fixture

After the test finishes, fixtures with teardown logic (like `apiClient` calling `client.dispose()`) run automatically.

### Step 7 — The test executes
The test body runs:
- It calls **page-object methods** (`loginPage.login(validUser)`)
- Each method internally interacts with locators (`this.usernameInput.fill(...)`)
- **Assertions** (`expect(count).toBe(1)`) check the outcome

If an assertion fails or an action errors, Playwright:
- Captures a screenshot (`screenshot: 'only-on-failure'`)
- Saves a video (`video: 'retain-on-failure'`)
- Saves a trace if it's a retry (`trace: 'on-first-retry'`)

### Step 8 — Retries (in CI only)
If `process.env.CI` is set, Playwright retries each failed test up to 2 times. On the very first retry it also captures a full trace.

### Step 9 — Reports are written
- **List reporter** prints results to the terminal as they happen
- **HTML reporter** writes a self-contained report to `reports/playwright-report/`
- **Allure reporter** writes raw results to `reports/allure-results/` (you generate the visual report later with `npm run allure:generate`)

### Step 10 — `global-teardown.ts` runs
Logs the run completion. In a bigger framework this would be where you'd push reports to a dashboard, clean up DB seeds, etc.

### Big-picture diagram

```
┌──────────────┐
│  npm test    │
└──────┬───────┘
       ▼
┌────────────────────┐    ┌─────────────────┐
│ playwright.config  │◄──▶│ env.config (.env)│
└──────┬─────────────┘    └─────────────────┘
       ▼
┌──────────────────┐
│  global-setup    │  (logs env, creates dirs)
└──────┬───────────┘
       ▼
┌─────────────────────────────────────────────┐
│  Workers spin up                             │
│   ├─ Test 1 ──► fixtures ──► page objects ──┐│
│   ├─ Test 2 ──► fixtures ──► page objects ──┤│
│   └─ Test N ──► fixtures ──► page objects ──┤│
│           ▼                                   │
│   assertions (expect)                         │
│           ▼                                   │
│   on failure: screenshot + video + trace     │
└──────┬───────────────────────────────────────┘
       ▼
┌──────────────────┐
│  Reports written │  (HTML + Allure + console list)
└──────┬───────────┘
       ▼
┌──────────────────┐
│ global-teardown  │
└──────────────────┘
```

---

## 4. Page Object Model (POM)

### What is POM?

POM is a design pattern where **every page (or major component) of your application gets a dedicated class.** That class owns:
- The **locators** for elements on the page
- High-level **actions** the user can perform

Tests then talk to these classes instead of the DOM.

### `pages/base.page.ts` — the parent

`BasePage` is an **abstract class** that every other page extends. It provides:

- A `Page` reference (`this.page`) — Playwright's browser-page handle
- A `Logger` (`this.logger`) — tagged with the page name
- Common helpers:
  - `goto(path)` — navigate
  - `getTitle()` / `getCurrentUrl()`
  - `isVisible(locator)` — boolean check
  - `clickWhenReady(locator)` — wait for visibility, then click
  - `fillWhenReady(locator, value)` — wait for visibility, then fill
  - `waitForUrl(fragment)` — wait until URL contains a substring

**Why a base class?** Every page does these things. Putting them once in `BasePage` means we never repeat ourselves.

### `pages/login.page.ts` — example page

```ts
export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page, 'login');
    this.usernameInput = page.locator('[data-test="username"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton  = page.locator('[data-test="login-button"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async login(credentials: UserCredentials) {
    await this.fillWhenReady(this.usernameInput, credentials.username);
    await this.fillWhenReady(this.passwordInput, credentials.password);
    await this.clickWhenReady(this.loginButton);
  }

  async getErrorMessage(): Promise<string> { ... }
}
```

A test using it reads like English:
```ts
await loginPage.open();
await loginPage.login(validUser);
```

No selectors, no waits, no `click().then(...)` boilerplate.

### `pages/dashboard.page.ts` — saucedemo's inventory page
- Locators for inventory list, cart link, cart badge, sort dropdown, burger menu
- Methods: `addItemToCart(name)`, `getCartCount()`, `openCart()`, `sortBy(option)`, `logout()`

### `pages/cart.page.ts`
- Methods: `getItemCount()`, `getItemNames()`, `proceedToCheckout()`

### `pages/checkout.page.ts`
- Multi-step page: form → overview → confirmation
- Methods: `fillCheckoutForm(info)`, `clickContinue()`, `clickFinish()`, `getConfirmationHeader()`

> **Why no `user-management.page.ts`?** Saucedemo doesn't have a user-management screen. It was deliberately omitted so we don't fake functionality just to fill a filename. In a real product you'd add it the same way.

### Why locators and actions live inside page classes

1. **One source of truth.** When the developers change `[data-test="login-button"]` to `[data-test="signin-button"]`, you update **one line** in `login.page.ts`. Without POM you'd hunt through every test.
2. **Tests are readable.** `loginPage.login(validUser)` reads like a requirement; `await page.locator('[data-test="username"]').fill('...')` reads like implementation detail.
3. **Reusable.** The same `loginPage.login()` is called by 10 different tests — define it once, use it everywhere.
4. **Easier reviews.** A reviewer can scan a test and immediately see *what* is being tested without parsing selectors.

### How POM reduces duplication — concrete example

Without POM, ten different tests doing "log in then assert something" would have:
```ts
await page.locator('[data-test="username"]').fill('standard_user');
await page.locator('[data-test="password"]').fill('secret_sauce');
await page.locator('[data-test="login-button"]').click();
```
…repeated 10 times. With POM, all 10 just call `await loginPage.login(validUser)`. One change, one fix.

---

## 5. Fixtures

### What is a fixture?

A **fixture** is a piece of state or an object that a test depends on but should not have to construct itself. Playwright comes with fixtures like `page`, `browser`, `request`, `context`. We **extend** that list with our own.

### `fixtures/test-fixtures.ts` — the dependency-injection layer

```ts
export const test = base.extend<TestFixtures>({
  loginPage:     async ({ page }, use) => { await use(new LoginPage(page)); },
  dashboardPage: async ({ page }, use) => { await use(new DashboardPage(page)); },
  cartPage:      async ({ page }, use) => { await use(new CartPage(page)); },
  checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
  apiClient:     async ({}, use) => {
    const client = await ApiClient.create();
    await use(client);
    await client.dispose();
  },
  logger: async ({}, use, testInfo) => {
    await use(new Logger(`test:${testInfo.title}`));
  },
});

export { expect };
```

Three things happen here:
1. **Extend** — we tell Playwright "alongside `page`, `browser`, etc., I also want these fixtures available."
2. **Setup logic** — what runs before the test (`new LoginPage(page)`, `await ApiClient.create()`)
3. **Teardown** — anything after `use(...)` runs after the test (e.g. `client.dispose()`)

### How tests consume fixtures

A test simply lists the fixtures it needs in its parameter object:

```ts
test('purchase flow', async ({ loginPage, dashboardPage, cartPage, checkoutPage, logger }, testInfo) => {
  await loginPage.open();
  await loginPage.login(validUser);
  // ...
});
```

Playwright sees those names, runs the matching fixture setup blocks, and passes the results in. After the test finishes, teardown blocks run automatically.

### Why we don't `new LoginPage(page)` inside test files

If every test did `const loginPage = new LoginPage(page);`:

- That line is repeated in 100 tests. Boilerplate.
- If `LoginPage`'s constructor signature changes (e.g. takes a logger now), you fix 100 files.
- Tests become coupled to construction details rather than focusing on *what* they test.

Fixtures **invert that dependency** — the test just declares what it needs, and the framework provides it. This is the same idea as constructor injection in Spring, fixtures in pytest, or `@Inject` in Angular.

### Concrete example from this project

Look at `tests/e2e/purchase-flow.spec.ts`:

```ts
import { test, expect } from '../../fixtures/test-fixtures';

test('user can complete a purchase end-to-end', async (
  { page, loginPage, dashboardPage, cartPage, checkoutPage, logger },
  testInfo
) => {
  await loginPage.open();
  await loginPage.login(validUser);
  // ...
});
```

The test imports `test` from **our fixtures file**, not from `@playwright/test` directly. That's the key — by importing from the fixtures module, every test in the project gets the page-object fixtures injected automatically.

---

## 6. Test Files

### UI tests — `tests/ui/`

This folder is currently a placeholder. It's set up so that as the suite grows, you drop new specs in like `login.spec.ts` or `inventory-sort.spec.ts`. The page objects and fixtures are already wired — a new UI spec is literally:

```ts
import { test, expect } from '../../fixtures/test-fixtures';
import { invalidUser } from '../../test-data/login.data';
import { ERROR_MESSAGES } from '../../constants/messages';

test('shows error for invalid credentials', async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login(invalidUser);
  expect(await loginPage.getErrorMessage()).toBe(ERROR_MESSAGES.INVALID_CREDENTIALS);
});
```

### API tests — `tests/api/`

The two files (`auth.api.spec.ts` and `users.api.spec.ts`) are **template specs** wrapped in `test.describe.skip(...)`. They demonstrate how to use the `ApiClient`:

```ts
test('POST /auth/login — succeeds with valid credentials', async ({ apiClient }) => {
  const response = await apiClient.post<{ token: string }>('/auth/login', {
    data: { username: 'REPLACE_ME', password: 'REPLACE_ME' },
  });
  expect(response.status).toBe(200);
  expect(response.body).toHaveProperty('token');
});
```

To make them real:
1. Set `API_BASE_URL=https://your-api.com` in `.env`
2. Replace placeholder paths and payloads
3. Remove `.skip` from the `test.describe`

The skipped specs still appear in reports as **skipped** — clear visual signal that the API layer is wired but inactive.

### E2E test — `tests/e2e/purchase-flow.spec.ts`

The single fully-implemented test. Walks through saucedemo end-to-end:

| Step | What it validates |
|---|---|
| Login with valid creds | Authentication works; landing page loads |
| Add "Sauce Labs Backpack" to cart | Cart counter increments to 1 |
| Open cart | Item appears in the cart list |
| Fill checkout form | Form accepts valid input |
| Continue & finish order | Confirmation screen "Thank you for your order!" appears |

The test uses `test.step(...)` to break itself into named sub-steps, which makes the Allure report easier to read. Screenshots are attached at three checkpoints (inventory, cart, complete) for visual evidence in the report.

---

## 7. Configuration & Environments

### `.env`

A simple key=value file at the project root. Loaded automatically by `dotenv`. Holds **environment-specific** and **secret-like** values:

```
TEST_ENV=qa
BASE_URL=https://www.saucedemo.com
API_BASE_URL=
STANDARD_USERNAME=standard_user
STANDARD_PASSWORD=secret_sauce
API_AUTH_TOKEN=
```

`.env` is **gitignored**. `.env.example` is committed as a template so a new contributor knows which keys they need.

### `config/env.config.ts`

The dispatcher. Reads `process.env.TEST_ENV`, looks it up in a map, and returns the right `EnvConfig` object:

```ts
const envMap = { qa: qaEnv, staging: stagingEnv, prod: prodEnv };

export function getConfig(): EnvConfig {
  const requested = (process.env.TEST_ENV ?? 'qa').toLowerCase();
  const config = envMap[requested];
  if (!config) throw new Error(`Unknown TEST_ENV "${requested}"...`);
  return config;
}
```

Strong-typed `EnvConfig` interface: `name`, `baseURL`, `apiBaseURL`, `timeout`, `credentials`, `apiAuthToken`. If you forget a field, TypeScript fails the build.

### `qa.env.ts`, `staging.env.ts`, `prod.env.ts`

Each one returns an `EnvConfig` for its environment. Values default to `process.env.X`, falling back to safe defaults for QA only:

```ts
export const qaEnv: EnvConfig = {
  name: 'qa',
  baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseURL: process.env.API_BASE_URL ?? '',
  timeout: 60_000,
  credentials: {
    username: process.env.STANDARD_USERNAME ?? 'standard_user',
    password: process.env.STANDARD_PASSWORD ?? 'secret_sauce',
  },
};
```

### How environment switching works

```bash
TEST_ENV=staging npm test
TEST_ENV=prod npm run test:e2e -- --project=chromium
```

The test code never changes. Page objects, tests, fixtures — all blissfully unaware. They just call `env.baseURL` and trust the dispatcher.

This is what makes the framework portable: **same code, three environments**.

---

## 8. Utilities

### `utils/logger.utils.ts`

Tagged, color-coded console logger. Why not just `console.log`?
- Each log line includes a **timestamp** and a **tag** (`page:login`, `api`, `framework`)
- Levels: `info`, `warn`, `error`, `debug` (debug only fires when `DEBUG=true`)
- Supports child loggers — `logger.child('subtag')` produces `framework:subtag`

In the test output you see lines like:
```
[2026-05-04T23:32:09.084Z] [INFO] [page:login] Logging in as "standard_user"
```

Worth its weight when debugging CI failures three timezones away.

### `utils/wait.utils.ts`

Thin wrappers over Playwright waits, named for **intent**:
- `waitForElementVisible(locator, timeout?)`
- `waitForElementHidden(locator, timeout?)`
- `waitForUrlContains(page, fragment, timeout?)`
- `waitForNetworkIdle(page, timeout?)`

Why wrap them? Three reasons:
1. **Consistent default timeouts** — pulled from `constants/timeouts.ts`
2. **One place to swap out** — if your team picks a different waiting strategy, you change one file
3. **Readable** — `waitForElementVisible(locator)` vs `locator.waitFor({ state: 'visible' })`

### `utils/screenshot.utils.ts`

Two helpers:
- `attachScreenshot(page, testInfo, name)` — full-page screenshot, attached to Allure
- `attachJson(testInfo, name, body)` — pretty-print a JSON payload into the report

Used inside the E2E test at key checkpoints to give the Allure report visual evidence.

### `utils/api.utils.ts` — the **`ApiClient`** ⭐

The most important utility. A typed wrapper around Playwright's `APIRequestContext`.

**Features:**
- All HTTP verbs: `get`, `post`, `put`, `patch`, `delete`
- **Generic typing** — `apiClient.get<UserType>('/users/1')` returns a typed body
- **Auto JSON parsing** — falls back to raw text if response isn't JSON
- **Auto logging** — every request logs method, URL, status, duration
- **Configurable base URL** — pulled from `env.apiBaseURL`
- **Default headers** — `Content-Type: application/json`, optional `Authorization`
- **Interceptors** — pluggable `requestInterceptors` and `responseInterceptors` arrays for auth refresh, retry logic, schema validation, etc.

**Typical usage:**
```ts
const response = await apiClient.post<{ token: string }>('/auth/login', {
  data: { username, password },
});
expect(response.status).toBe(200);
expect(response.body.token).toBeTruthy();
```

The `ApiResponse<T>` shape includes `status`, `ok`, `headers`, `body` (parsed), `rawBody`, and `durationMs` — everything you need for assertions and debugging.

### `utils/data.utils.ts`

Random data generators:
- `randomString(length)`
- `randomEmail(domain?)`
- `randomNumber(min, max)`
- `pickRandom(items)`
- `uniqueId(prefix)`

Used to avoid collisions when tests create resources (`name: 'QA User abc123'`).

### Why utilities make the framework reusable

- **Same logger** in tests, fixtures, page objects, scripts. Single mental model.
- **Same `ApiClient`** for backend assertions, test data seeding via API, auth pre-warming. Build it once, use everywhere.
- **Same wait helpers** keep timeouts consistent — when you need to bump the default, you bump it in `constants/timeouts.ts` and the entire framework follows.

---

## 9. Constants & Test Data

### `constants/`

Three files; they are intentionally tiny:

- **`routes.ts`** — every URL path the app uses (`/inventory.html`, `/cart.html`, etc.)
- **`messages.ts`** — error and success strings displayed by the UI (so we don't hard-code them in assertions)
- **`timeouts.ts`** — named timeouts (`SHORT`, `MEDIUM`, `LONG`)

Example usage:
```ts
import { ROUTES } from '../constants/routes';
import { ERROR_MESSAGES } from '../constants/messages';
import { TIMEOUTS } from '../constants/timeouts';

await page.goto(ROUTES.LOGIN);
expect(await loginPage.getErrorMessage()).toBe(ERROR_MESSAGES.INVALID_CREDENTIALS);
await locator.waitFor({ state: 'visible', timeout: TIMEOUTS.MEDIUM });
```

### `test-data/`

Static and generated data used by tests:
- **`login.data.ts`** — `validUser` (from env), `invalidUser`, `lockedOutUser`
- **`users.data.ts`** — `newUserPayload()` factory for API tests
- **`payment.data.ts`** — `defaultCheckoutInfo` for the saucedemo checkout

### Why hardcoded values inside test specs are bad

Compare:
```ts
// ❌ Bad — values scattered across tests
await loginPage.fillUsername('standard_user');
await loginPage.fillPassword('secret_sauce');
expect(error).toBe('Epic sadface: Username and password do not match any user in this service');

// ✅ Good
await loginPage.login(validUser);
expect(error).toBe(ERROR_MESSAGES.INVALID_CREDENTIALS);
```

The bad version means:
- When the password rotates, you grep through every spec
- When the error message wording changes, you grep through every spec
- Reviewers can't tell at a glance *which* user/string is being used vs. *which* test scenario it represents

The good version names the intent (`validUser`, `INVALID_CREDENTIALS`) and isolates the value to one place.

---

## 10. Reporting

### Playwright HTML report
Generated automatically into `reports/playwright-report/`. Open it with:
```bash
npm run report
```
You get a clickable summary of every test, with steps, attachments, traces, and rerun controls.

### Allure report
Allure is the industry-standard reporting tool for QA. It produces richer, executive-friendly reports with charts, suites, history trends, and severity tags.

Two-step flow:
```bash
npm run allure:generate    # convert raw results → HTML report
npm run allure:open        # open in browser

# or one-shot:
npm run allure:serve
```

The `allure-playwright` reporter writes raw JSON results to `reports/allure-results/`. The `allure-commandline` package generates the HTML.

### Failure artifacts

`playwright.config.ts` configures three artifact policies:

| Setting | Behavior |
|---|---|
| `screenshot: 'only-on-failure'` | Capture a full-page screenshot when a test fails |
| `video: 'retain-on-failure'` | Record video; keep it only if the test fails |
| `trace: 'on-first-retry'` | Capture a full trace on the first retry (lets you time-travel through the failure) |

Artifacts land in `test-results/` and are automatically referenced in both reports.

**Trace viewer** is the killer feature — `npx playwright show-trace test-results/.../trace.zip` opens an interactive timeline showing every action, network call, console log, and DOM snapshot.

---

## 11. CI/CD with GitHub Actions

### `.github/workflows/playwright-ci.yml`

Triggers:
- Push to `main`/`master`
- Any pull request targeting them
- Manual `workflow_dispatch`

Job: `test`, runs on `ubuntu-latest`, with a **matrix** across `chromium`, `firefox`, `webkit`. Each matrix entry runs the full suite for one browser.

### What the pipeline does

1. **Checkout** the repo
2. **Set up Node 20** (with npm cache for speed)
3. **`npm ci`** — clean install from `package-lock.json`
4. **`npx playwright install --with-deps <browser>`** — downloads the browser binary + system deps
5. **Type-check** (`npm run typecheck`) — fail fast if TS is broken
6. **Run tests** for that matrix browser
7. **Upload artifacts** — Playwright HTML, Allure results, and (on failure) traces/videos

### Environment variables

The workflow injects `TEST_ENV`, `BASE_URL`, `STANDARD_USERNAME`, `STANDARD_PASSWORD`, and `CI=true`. In a real product you'd source these from **GitHub Secrets** rather than hard-coding.

### Why `CI=true` matters

Inside `playwright.config.ts`:
- `retries: process.env.CI ? 2 : 0` — retries flaky tests automatically in CI only
- `workers: process.env.CI ? 2 : undefined` — caps parallelism on the CI runner
- `forbidOnly: !!process.env.CI` — fails the build if a developer accidentally pushed `test.only(...)`
- `slowMo: process.env.CI ? 0 : 1000` — runs at full speed in CI; slow & visible locally

### Artifact upload

Three uploads, all `if: always()` so they happen even on failure:
- `playwright-report-{browser}` — the HTML report
- `allure-results-{browser}` — raw Allure data
- `test-results-{browser}` — traces/videos/screenshots (only if the job failed)

Each retains for 14 days. You download them straight from the GitHub Actions run page.

---

## 12. How I Would Explain This Framework in an Interview

> *Use this as a script when an interviewer says: "Walk me through your test automation framework."*

"I built this as a production-grade Playwright + TypeScript framework that supports UI, API, and end-to-end testing in a single project. The structure follows the patterns I'd expect in a senior SDET role at a US tech company.

At the architectural level it's organized into clear, layered concerns. **Tests** live in `tests/`, split by type — UI, API, and E2E — so I can run any subset independently. **Page objects** live in `pages/`, where each page or major component of the application has its own class. The class owns the locators and exposes high-level business actions like `login()` or `addItemToCart()`. Tests **never** touch the DOM directly — they call methods on the page objects.

To inject those page objects into tests, I'm using **Playwright's fixtures**. I extended the base `test` object in `fixtures/test-fixtures.ts` to provide `loginPage`, `dashboardPage`, `cartPage`, `checkoutPage`, and an `apiClient` to every spec automatically. That keeps tests focused on intent — they just declare what they need in their parameters and Playwright wires it up. It also gives me clean teardown logic, so things like the API client are disposed automatically.

For **environment management**, I have a `config/` folder with one file per environment — qa, staging, prod — and a dispatcher (`env.config.ts`) that reads `TEST_ENV` from `.env` and returns the right config object. That means the same suite runs against any environment by just changing `TEST_ENV=staging npm test`. No code changes.

The **utilities layer** is where the real reusability lives. The most important one is the `ApiClient` in `utils/api.utils.ts` — a typed wrapper around Playwright's `APIRequestContext` with generic response typing, auto JSON parsing, request/response logging, and pluggable interceptors. So when the team is ready to add API tests, they just set `API_BASE_URL` and drop endpoints into the template specs. Other utilities cover structured logging, explicit waits, screenshot/Allure attachments, and random data generation.

For **reporting** I'm using both the Playwright HTML reporter and **Allure**. Playwright HTML is great for quick local debugging, Allure gives me richer trends and executive-friendly views. On failure, the framework auto-captures screenshots, video, and a full trace — the trace lets me time-travel through the failure with a Playwright debugger.

For **CI**, I have a GitHub Actions workflow that runs on push and PR. It runs the full suite in a matrix across chromium, firefox, and webkit, and uploads HTML reports, Allure results, and on-failure traces as artifacts. In CI I have retries enabled to handle the occasional flaky test, and `forbidOnly: true` so a developer can't accidentally land `test.only()`.

The current implementation includes one fully-working E2E test — a saucedemo purchase flow that exercises login, add-to-cart, checkout, and order confirmation. The API tests are template specs, intentionally skipped, that show the `ApiClient` usage pattern so future contributors only need to plug in real endpoints.

So if I had to summarize the design philosophy: **clean separation of concerns**, **no duplicated logic**, **environment portability**, and **CI-readiness from day one**. It's set up to scale from 5 tests to 5,000 without restructuring."

---

## 13. 15 Common Interview Questions & Answers

### Q1. Why did you use the Page Object Model?

POM gives me a single source of truth for every page. Locators and actions live inside the page class, so when the developers change a `data-test` attribute I update one file instead of every test. Tests become readable — `loginPage.login(validUser)` reads like a requirement instead of a string of selectors. It also makes onboarding faster and reviews easier.

### Q2. Why did you use fixtures?

Fixtures are how I inject dependencies — page objects, the API client, the logger — into tests without each test having to construct them manually. Three benefits: (1) zero boilerplate at the top of every spec, (2) automatic teardown logic, like disposing the API client, and (3) when a constructor signature changes I update one fixture instead of 100 tests.

### Q3. How do you handle multiple environments?

I have a `config/` folder with `qa.env.ts`, `staging.env.ts`, and `prod.env.ts` — each is a typed `EnvConfig` object. A dispatcher in `env.config.ts` reads `TEST_ENV` from the `.env` file and returns the right object. Tests and page objects only ever read from that object, so switching from QA to staging is just `TEST_ENV=staging npm test` — no code changes.

### Q4. How do you handle reports?

Two reporters: Playwright's built-in HTML report for quick local debugging, and Allure for richer dashboards. The HTML report opens with `npm run report`, and Allure with `npm run allure:serve`. Both reports are uploaded as GitHub Actions artifacts so anyone can download them from the CI run page. On failure, screenshots, video, and a full Playwright trace are attached automatically.

### Q5. How do you handle flaky tests?

Three layers. **First**, prevention — Playwright's auto-waiting and the explicit wait helpers in `utils/wait.utils.ts` mean I rarely write hard-coded sleeps. **Second**, retries — in `playwright.config.ts` I have `retries: process.env.CI ? 2 : 0`, so CI auto-retries flaky tests but local runs surface them immediately so I can fix the root cause. **Third**, traces — `trace: 'on-first-retry'` captures a full time-travel trace I can replay to diagnose what went wrong.

### Q6. How does CI/CD work?

I have a GitHub Actions workflow at `.github/workflows/playwright-ci.yml`. It triggers on push and PR, sets up Node 20, runs `npm ci`, installs Playwright browsers, type-checks, then runs the suite in a matrix across chromium / firefox / webkit. It uploads the Playwright HTML report, Allure results, and on-failure traces as artifacts with a 14-day retention.

### Q7. How do you run only UI / API / E2E tests?

The `tests/` folder is split by layer, and `package.json` has dedicated scripts: `npm run test:ui`, `npm run test:api`, `npm run test:e2e`. Each one passes the right subdirectory to Playwright. I can also filter by browser with `--project=chromium` or run a specific file directly.

### Q8. How do you manage test data?

Three patterns. **Static, environment-bound data** like credentials lives in `.env` and is exposed via `EnvConfig`. **Static, scenario-specific data** like checkout addresses lives in `test-data/`. **Dynamic data** is generated at runtime with helpers in `utils/data.utils.ts` — `randomEmail()`, `randomString()`, `uniqueId()`. I never hard-code data inside spec files; that keeps tests readable and avoids hunting through them when a value needs to change.

### Q9. How do you debug failed tests?

First stop is the Playwright trace viewer — `npx playwright show-trace <path>` gives me a full timeline with DOM snapshots at every step. For lighter debugging I run `npm run test:debug` which sets `PWDEBUG=1` and pauses execution at every action. Locally I also have headed mode with `slowMo: 1000` enabled by default so I can watch the browser act in real time. Logs from the structured logger help correlate test steps with backend or network activity.

### Q10. What's the difference between UI tests, API tests, and E2E tests in your framework?

**UI tests** (`tests/ui/`) are narrow — they exercise a single page or feature in isolation, like login validation. They're fast and pinpoint regressions to a small surface. **API tests** (`tests/api/`) hit endpoints directly using the `ApiClient` — no browser overhead, ideal for status, schema, and edge-case coverage. **E2E tests** (`tests/e2e/`) simulate a real user across multiple pages — slower but the highest confidence test that the system works as a whole. I aim for a healthy pyramid: lots of API and unit tests at the bottom, fewer E2E tests at the top.

### Q11. Why TypeScript instead of JavaScript?

TypeScript catches whole classes of bugs at compile time — typos, wrong argument types, missing fields — before the test ever runs. The IDE autocompletes everything, and refactors are safe because TypeScript flags every consumer. Strong typing also makes the framework self-documenting — when I see `apiClient.post<UserResponse>(...)` I immediately know the response shape. Almost every senior automation role lists TypeScript as a requirement.

### Q12. How does the API testing layer work even though there's no live API today?

The framework ships with a fully-built `ApiClient` in `utils/api.utils.ts` and one fixture (`apiClient`) wired into every test. The two API spec files in `tests/api/` are template specs — they're wrapped in `test.describe.skip(...)` and contain placeholder paths. To activate API testing I set `API_BASE_URL` in `.env`, replace the placeholder URLs and payloads, and remove the `.skip`. So the framework is **API-ready from day one** — only the endpoints are missing.

### Q13. How do you avoid duplication in your framework?

POM is the biggest one — locators and actions exist in **one** place per page. Constants and test-data folders mean strings and values are defined once. The `BasePage` provides common helpers like `clickWhenReady`, `fillWhenReady`, `waitForUrl` so individual page classes don't repeat boilerplate. Fixtures eliminate setup boilerplate at the test level. Utilities like the `ApiClient` and logger are reused everywhere — pages, tests, scripts.

### Q14. How does parallel execution work, and how do you handle test isolation?

Playwright runs tests in **worker processes** in parallel. Each worker gets its own isolated browser context, so cookies, storage, and sessions don't leak between tests. Inside a single file, tests can run serially or in parallel via `test.describe.parallel(...)`. I rely on the default isolation — every test gets a fresh context — and I never share mutable state via module-level variables. For tests that need an authenticated session, I'd use storage-state pre-warming via `global-setup.ts` instead of logging in inside every test.

### Q15. What would you add or improve next?

A few things on the roadmap: **(1)** real UI specs under `tests/ui/` covering login validation, sort, and logout. **(2)** A storage-state cache via `global-setup.ts` to skip the login step in tests that don't actually validate login. **(3)** Schema validation (zod or ajv) inside the `ApiClient`'s response interceptor so API responses are validated against a contract automatically. **(4)** A visual-regression layer using `expect(page).toHaveScreenshot()`. **(5)** Integration with a test management tool like Xray or TestRail via Allure labels. **(6)** Dockerizing the runner so anyone can run the suite in an identical environment.

---

## 14. Commands Reference

| Command | What it does |
|---|---|
| `npm install` | Installs all dependencies |
| `npx playwright install` | Downloads Chromium, Firefox, and WebKit browser binaries |
| `npm test` | Runs the full suite across all browsers |
| `npm run test:ui` | Runs only `tests/ui/` |
| `npm run test:api` | Runs only `tests/api/` (template specs are skipped) |
| `npm run test:e2e` | Runs only `tests/e2e/` |
| `npm run test:headed` | Runs with the browser UI visible |
| `npm run test:debug` | Runs in Playwright debug mode (`PWDEBUG=1`) — pauses at each action |
| `npm run test:chromium` | Runs all tests on Chromium only |
| `npm run test:firefox` | Runs all tests on Firefox only |
| `npm run test:webkit` | Runs all tests on WebKit only |
| `npm run report` | Opens the Playwright HTML report |
| `npm run allure:generate` | Converts raw Allure results into an HTML report |
| `npm run allure:open` | Opens the generated Allure report |
| `npm run allure:serve` | One-shot generate + open Allure (good for local) |
| `npm run typecheck` | Runs TypeScript strict-mode check (no test execution) |
| `npm run lint` | Runs ESLint over `.ts` files |
| `TEST_ENV=staging npm test` | Runs the suite against the staging environment |

---

### Final tips for using this document

- **Read the execution flow section twice.** Interviewers love when you can walk through what happens between `npm test` and "report ready" without skipping steps.
- **Memorize the "How I'd explain this framework" script** — adapt it in your own words. Don't recite it word-for-word.
- **Practice the Q&A out loud.** The first time you say something is always rougher than the third. Record yourself if you can.
- **Be honest about what's not built yet** — saying "the API layer is wired but I haven't pointed it at a real API yet because saucedemo doesn't expose one" is a stronger signal than pretending everything is done.

Good luck.
