---
"dharma-core": minor
---

Stores and derived stores now have `isHydrated()`, which returns whether the persisted state has been read from storage. It also turns `true` if the read failed or no storage is available. Subscribers are notified when it changes, even if the state didn't. Derived stores also have an `initialState`.
