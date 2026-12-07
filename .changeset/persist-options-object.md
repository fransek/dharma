---
"dharma-core": minor
---

**Breaking:** the persistence options are now grouped in the `persist` option. Instead of `persist: true` with `key`, `storage`, `serializer`, `write`, `read`, `syncWithStorageOn` and `onStorageError` at the top level of the config, pass them in an object:

```ts
// Before
createStore({
  initialState,
  persist: true,
  key: "count",
  syncWithStorageOn: "attach",
});

// After
createStore({
  initialState,
  persist: {
    key: "count",
    syncWithStorageOn: "attach",
  },
});
```

`persist: false` and leaving `persist` out still disable persistence. The options are typed as `PersistOptions` (and `PersistTransformOptions` with `write`). The `PersistConfig` and `NoPersistConfig` types are removed.
