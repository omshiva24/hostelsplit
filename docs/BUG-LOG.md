# Bug log

Real bugs found while building HostelSplit, and how they were fixed.

## 1. App crashed after tapping "Try a sample trip"
- **What happened:** blank screen; console said `TypeError: destroy is not a function`.
- **How we found it:** made an unminified (development) build, and React's warning pointed at a `useEffect`
  that "must not return anything besides a function".
- **Cause:** `useEffect(() => window.scrollTo(0, 0), [...])` uses an arrow function without braces, so it *returns*
  whatever `scrollTo` returns. In new versions of Chrome, `scrollTo()` returns a Promise, and React tried to call it
  as a clean-up function.
- **Fix:** write effects with a `{ }` body so they return nothing: `useEffect(() => { window.scrollTo(0, 0); }, [...])`.
- **Lesson:** code that "worked" for years can break when the browser changes. Read the exact error, reproduce it,
  fix the cause, then re-test.

## 2. The first deploy was blocked by the quality gate
- **What happened:** the very first Vercel build stopped at the type check:
  `src/main.tsx(6,8): error TS2882: Cannot find module or type declarations for side-effect import of './styles.css'.`
- **Why:** TypeScript 6 checks side-effect imports like `import './styles.css'` by default, and nothing told it what a `.css` import is.
- **Fix:** add `src/global.d.ts` with `declare module '*.css';`.
- **Lesson:** the build command `npm run typecheck && npm test && npm run build` did its job: broken code never reached users,
  and the old version (none yet) stayed live.
