# HostelSplit

Split hostel trip and mess expenses with friends, then settle up with a short list of UPI payments.

**Live app:** https://hostelsplit-phi.vercel.app
**Made by:** P Om Shiva, M.Tech CSE (2nd year), Pondicherry University
**Built live in:** the TechVibe24 vibe coding one-shot video on YouTube (https://www.youtube.com/@TECHVIBE24)

> © 2026 P Om Shiva. All rights reserved. This code is public to read, not to copy. See [LICENSE](LICENSE).

## Why I made this

Every hostel trip ends the same way: one friend paid for the bus, another for the food, someone else for the room,
and nobody remembers who owes whom. Someone always pays extra and feels too shy to ask for it back.
HostelSplit does the maths, shows a short list of payments that settles everyone, and gives a UPI button for each one.
No login, no server, no ads: your data stays on your phone.

## What it does

- Groups for each trip, room or mess bill; add friends with an optional UPI ID
- Add expenses and split them equally between any of the friends
- Balances: who gets money back and who owes, with a check that everything adds up to ₹0
- Settle up: never more than (friends − 1) payments, each with a one-tap `upi://pay` link
- Share a group as a link (the data lives in the link itself) or send a WhatsApp summary
- Installable on the home screen and works offline (PWA)

## How it was built (vibe coding, done properly)

1. A one-page plan first: [PRD.md](PRD.md)
2. Rules for the AI agent: [AGENTS.md](AGENTS.md)
3. Small slices, one prompt each, tests before code: [docs/PROMPTS.md](docs/PROMPTS.md)
4. A git commit after every working slice (see the history)
5. Real bugs written down with their fix: [docs/BUG-LOG.md](docs/BUG-LOG.md)

Safety choices: money is stored as whole paise (no floating-point errors); everything read from storage or a
shared link is validated field by field; no `dangerouslySetInnerHTML`; no API keys anywhere; only two runtime
packages (react, react-dom); strict security headers in [vercel.json](vercel.json). The Vercel build runs the
type check and all tests first, so a failing test blocks the deploy.

## Run it yourself (to learn from it)

Needs Node.js 22.18 or newer.

```bash
npm install
npm test          # 33 tests: money, splitting, settle-up, UPI links, sharing, validation
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
```

## Tech

React 19 + TypeScript, bundled with esbuild, tested with Node's built-in test runner, hosted on Vercel.
Handwriting font: Kalam by Indian Type Foundry (SIL Open Font License). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
