# Exchange SDET — Crypto Derivatives Mastery

A local-first, production-grade interactive course for senior testers preparing for
principal-level SDET roles at crypto derivatives exchanges (e.g. Paradex). Covers exchange
architecture, derivatives, matching engines, WebSockets, margin/liquidations, on-chain
validation, automation framework design, performance/observability and interview mastery.

The site is a Next.js 14 (App Router) TypeScript application with interactive labs for the
order book, matching engine, margin/liquidation, WebSocket reliability, scenario generation,
API strategy and incident response. It runs entirely in your browser; no external services.

## Quick start

```bash
cd sdet-course
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts

| Script              | Purpose                                             |
| ------------------- | --------------------------------------------------- |
| `npm run dev`       | Start the dev server                                |
| `npm run build`     | Production build                                    |
| `npm run start`     | Run the production build (used by Playwright)       |
| `npm run lint`      | ESLint via `next lint`                              |
| `npm run typecheck` | `tsc --noEmit`                                      |
| `npm test`          | Vitest unit + component tests                       |
| `npm run test:e2e`  | Playwright E2E tests (auto-starts production build) |
| `npm run format`    | Prettier write across `src/`                        |

## Project layout

```
sdet-course/
├── src/
│   ├── app/              # App router routes (landing, dashboard, modules, labs, …)
│   ├── components/       # UI primitives, theme, navigation, animations
│   ├── content/          # Curriculum, glossary, interview bank
│   ├── lib/              # Pure logic (margin, order book, utils)
│   └── styles/globals.css
├── tests/                # Vitest unit and component tests
├── e2e/                  # Playwright E2E specs
├── public/               # Static assets
├── .github/workflows/ci.yml
├── playwright.config.ts
├── vitest.config.ts
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
└── package.json
```

## Curriculum

13 modules from first principles to interview drills:

0. Role Orientation
1. Trading From First Principles
2. Crypto Derivatives
3. Exchange Architecture
4. Matching Engine Deep Dive
5. API and WebSocket Testing
6. Margin, Risk and Liquidation Testing
7. Smart Contract and On-Chain Validation
8. Automation Framework Architecture
9. Performance, Load and Reliability
10. Observability and Incident Readiness
11. Security and Privacy
12. Interview Mastery

Every lesson includes: first-principles explanation, simple example, trading example, SDET
risk angle, common bugs, how to test, interview answer, and a practice exercise.

## Labs

- Order book simulator (`/labs/order-book`)
- Matching engine simulator (`/labs/matching-engine`)
- Margin / liquidation calculator (`/labs/margin`)
- WebSocket stream simulator with chaos injection (`/labs/websocket`)
- Test case generator (`/labs/scenario-generator`)
- API test strategy builder (`/labs/api-strategy`)
- Incident response drill (`/labs/incident-drill`)
- Mock interview randomiser (`/mock-interview`)

Plus dedicated views: system design lab (`/system-design`), test strategy lab
(`/test-strategy`), and CI/CD + observability (`/observability`).

## Deployment to Vercel

The app is Vercel-ready. Two paths:

**Option A — connect this folder as the project root.**
Set the Vercel project's "Root directory" to `sdet-course/` and Vercel will detect Next.js.
No `vercel.json` is needed.

**Option B — deploy via the CLI.**

```bash
cd sdet-course
npx vercel link
npx vercel --prod
```

Required environment variables:

- `NEXT_PUBLIC_SITE_URL` (optional; used in metadata).

No secrets are committed. See `.env.example`.

## Testing strategy

- **Unit + component tests (Vitest)** cover the pure margin and order book logic plus
  component behaviours (e.g. `Button`).
- **Content invariants** are tested: every lesson has the required structured fields, slug
  uniqueness, glossary uniqueness, interview-bank coverage of core categories.
- **Playwright E2E** runs against `npm run start` and exercises landing, navigation,
  module → lesson flow, and the interactive labs (order book, margin, WebSocket, interview).

```bash
npm test
npm run test:e2e
```

## CI/CD

GitHub Actions workflow (`.github/workflows/ci.yml`) runs lint, typecheck, unit tests,
build and Playwright E2E. The Playwright HTML report is uploaded as an artifact.

## Development conventions

- Strict TypeScript across the board.
- `data-testid` attributes on interactive elements for stable E2E selectors.
- Dark/light mode via `next-themes` with system fallback.
- No real-time clocks or randomness sneak into pure logic; deterministic seeds where
  randomness is shown.
- Accessible UI: semantic HTML, ARIA labels on icon buttons, role-based selectors.
