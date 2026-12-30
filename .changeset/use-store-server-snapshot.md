---
"dharma-react": minor
---

**Breaking:** `useStore` and `useStoreContext` now return the store's `initialState` on the server and during hydration, instead of its current state. This fixes hydration mismatches in components that hydrate after the store has changed. If you call `set` on a store before rendering on the server, pass that data as `initialState` instead.
