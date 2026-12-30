---
"dharma-react": minor
---

`useStore` and `useStoreContext` now return the store's `initialState` on the server and during hydration, instead of its current state. This fixes hydration mismatches in components that hydrate after the store has changed. Data that the server should render has to be in `initialState`, not added with `set`.
