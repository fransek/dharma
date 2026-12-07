---
"dharma-core": minor
---

Added the `write` and `read` options for transforming the state that is persisted. `write` returns the value to store, e.g. `write: ({ todos, filter }) => ({ todos, filter })` to leave out loading and error states, and changes to values it leaves out don't write to storage. `read` applies a stored value to the state when it is loaded, which allows storing part of a nested object or a value in any shape. Without `read`, the stored value is shallow-merged into the state. A typed serializer is checked against the value returned by `write`. Adds the `PersistTransformConfig` and `PersistTransformStoreConfig` types, used by new `createStore` overloads.
