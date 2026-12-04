---
"dharma-core": minor
---

Added the `partialize` option for persisting only part of the state, e.g. `partialize: ({ todos, filter }) => ({ todos, filter })`. The persisted part is merged into the state when loaded, so values that aren't persisted keep their current values, and changes to them don't write to storage. A typed serializer is checked against the persisted part. Adds the `PartialPersistConfig` and `PartialPersistStoreConfig` types, used by a new `createStore` overload.
