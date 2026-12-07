---
"dharma-core": minor
---

A serializer's `parse` may now return a function that receives the current state and returns the loaded state. It is applied like an updater passed to `set`, which lets a serializer keep values that aren't stored, e.g. the transforms of `dharma-serializer`.
