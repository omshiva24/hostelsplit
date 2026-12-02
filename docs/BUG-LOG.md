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
