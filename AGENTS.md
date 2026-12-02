# AGENTS.md — rules for AI coding agents working on HostelSplit

## Project
HostelSplit: split trip and mess expenses between hostel friends. Read PRD.md before any change.

## Stack
- React + TypeScript, bundled by esbuild (build.mjs), plain CSS (src/styles.css). No UI framework.
- Only two runtime packages: react and react-dom. Fewer packages = fewer supply-chain risks.
- Tests: Node's built-in test runner (`node --test`), no extra test packages.
  Pure logic lives in src/lib/ and must have tests in src/lib/*.test.ts.
- Relative imports inside src/lib use the `.ts` extension (Node runs the tests directly).

## Commands
- `npm install` — install
- `npm run dev` — build and serve on http://localhost:5173 (rebuild on save)
- `npm test` — run all tests (must pass before every commit)
- `npm run typecheck` — TypeScript check
- `npm run build` — production build to dist/

## Rules
1. Money is always an integer number of paise. Use src/lib/money.ts helpers. Never use floats for money.
2. Work in small slices: one feature per change, then run tests and build.
3. Do not add new npm packages without asking first.
4. Never use dangerouslySetInnerHTML. Never put secrets or API keys in the code.
5. Keep every screen usable on a 360px-wide phone.
6. Do not change PRD.md, AGENTS.md or LICENSE unless asked.

## Owner
P Om Shiva, M.Tech CSE (2nd year), Pondicherry University. All rights reserved (see LICENSE).
