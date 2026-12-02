# The prompts used to build HostelSplit

Each prompt was given to an AI coding agent in this order. After each one: run the tests, check the app, review the diff, and commit.

## 0. Plan first
> I want to build an app for hostel friends to split trip expenses. Before writing any code, ask me 5 questions,
> then write a one-page PRD.md: problem, users, MVP features, out of scope, rules, screens, and what "done" means.

## 1. Project rules
> Create AGENTS.md for this project: the stack (React + TypeScript, plain CSS, as few packages as possible,
> Node's built-in test runner), the commands, and these rules: money in integer paise only, small slices,
> tests must pass before commit, no new packages without asking, no secrets in code, mobile first.

## 2. Scaffold
> Set up React + TypeScript with an esbuild build script (build.mjs) and npm scripts for dev, test, typecheck and build.
> Only the scaffold and one placeholder screen. Do not build features yet.

## 3. Core logic with tests first
> In src/lib, write the settle-up logic: equal splits, balances, and a list of payments that settles everyone.
> Write the tests FIRST in settle.test.ts, including: ₹100 split between 3 people must add up to exactly ₹100,
> balances must sum to zero, and the number of payments must be at most (people − 1). Then make the tests pass.

## 4. Expenses screen
> Build the Expenses screen from PRD.md: group name, members (name + optional UPI ID), and an "add expense" form
> (what, amount, paid by, split between). Save everything in localStorage. Use only src/lib helpers for money.

## 5. Balances and settle up
> Add the Balances and Settle up screens. For each payment, show a "Pay via UPI" button using a upi://pay link
> when the receiver has a valid UPI ID. Add tests for the UPI link builder.

## 6. Sharing
> Add "Share group link" (the group encoded in the URL hash) and "Copy WhatsApp summary". Add tests for encode/decode.

## 7. Installable app
> Make it an installable PWA: web manifest, icons, and a service worker that caches the app so it opens offline.

## 8. About and licence
> Add an About screen with "Why I made this" and "Made by P Om Shiva, M.Tech CSE (2nd year), Pondicherry University".
> Add an All Rights Reserved LICENSE and a README with the live link and how to run it.
