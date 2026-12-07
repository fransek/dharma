---
"dharma-core": minor
---

Added the `write` and `read` options for transforming the state that is persisted. `write` returns the value to store, e.g. `write: ({ todos, filter }) => ({ todos, filter })` to leave out loading and error states, and changes to values it leaves out don't write to storage. `read` returns the part of the state to update from a stored value, which is shallow-merged into the state like `set`. This allows storing part of a nested object or a value in any shape. Without `read`, the stored value is shallow-merged into the state. A typed serializer is checked against the value returned by `write`. Adds the `PersistTransformOptions` and `PersistTransformStoreConfig` types, used by new `createStore` overloads.
