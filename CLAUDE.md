# Playwright Automation Framework (Production-Grade)

You are building a complete, production-ready Playwright automation framework using TypeScript.

This project must be scalable, maintainable, CI/CD-ready, and follow industry SDET best practices used in US-based companies.

---

## 🚀 Project Goal

Create a fully working Playwright framework that supports:

- UI Testing
- API Testing
- End-to-End Testing
- Page Object Model (POM)
- Fixtures-based architecture
- Environment-based configuration
- Allure reporting
- CI/CD via GitHub Actions
- Screenshots, videos, and traces on failure

This should be a **GitHub portfolio-ready project**.

---

## ⚠️ IMPORTANT: Project Starts from EMPTY Folder

You must set up EVERYTHING from scratch.

### Step 1: Initialize Project

- Run: `npm init -y`

### Step 2: Install Dependencies

Install:

- @playwright/test
- typescript
- ts-node
- dotenv
- allure-playwright

(Optional but preferred: eslint)

### Step 3: Install Browsers

Run:

`npx playwright install`

### Step 4: Setup TypeScript

Create `tsconfig.json` with proper configuration.

### Step 5: Create Playwright Config

Create `playwright.config.ts` manually with:

- baseURL support
- retries (CI-based)
- parallel execution
- screenshot/video/trace on failure
- multiple browsers (Chromium, Firefox, WebKit)
- Allure reporter

---

## 📁 Folder Structure (STRICT)

```text
playwright-automation-framework/
├── tests/
│   ├── ui/
│   │   ├── login.spec.ts
│   │   ├── dashboard.spec.ts
│   │   └── user-management.spec.ts
│   │
│   ├── api/
│   │   ├── auth.api.spec.ts
│   │   └── users.api.spec.ts
│   │
│   └── e2e/
│       └── purchase-flow.spec.ts
│
├── pages/
│   ├── base.page.ts
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   └── user-management.page.ts
│
├── fixtures/
│   └── test-fixtures.ts
│
├── config/
│   ├── env.config.ts
│   ├── qa.env.ts
│   ├── staging.env.ts
│   └── prod.env.ts
│
├── utils/
│   ├── wait.utils.ts
│   ├── screenshot.utils.ts
│   ├── api.utils.ts
│   ├── data.utils.ts
│   └── logger.utils.ts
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
├── reports/
│   ├── allure-results/
│   └── playwright-report/
│
├── auth/
│   └── storage-state.json
│
├── scripts/
│   ├── global-setup.ts
│   └── global-teardown.ts
│
├── .github/
│   └── workflows/
│       └── playwright-ci.yml
│
├── .env
├── .gitignore
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── README.md

Framework Rules
Use TypeScript only
Use Playwright test runner
Implement Page Object Model (POM)
Use fixtures for dependency injection
Do NOT create page objects inside tests
Keep locators inside page classes
Keep test data separate
Use environment configs for URLs
Add reusable utility classes
Enable screenshot/video/trace on failure
Integrate Allure reporting
Add GitHub Actions workflow
Add meaningful README
Use .env for environment variables
Do NOT hardcode credentials
Follow clean architecture and naming
🌐 Demo Application (MANDATORY)

Use:

https://www.saucedemo.com/

Credentials:

Username: standard_user
Password: secret_sauce

Use this for UI and E2E test implementation.

📦 Required Scripts (package.json)

Must include:

npm test
npm run test:ui
npm run test:api
npm run test:e2e
npm run test:headed
npm run test:debug
npm run report
npm run allure:generate
npm run allure:open
⚙️ CI/CD

Create GitHub Actions workflow:

.github/workflows/playwright-ci.yml

It should:

Install dependencies
Install Playwright browsers
Run tests
Upload reports
✅ Final Output Requirement

The framework MUST run successfully with:

npm install
npx playwright install
npm test
🎯 Quality Expectation

This must look like a real senior SDET framework, not a basic demo.

Focus on:

Clean architecture
Reusability
Scalability
CI/CD readiness
Interview-level quality