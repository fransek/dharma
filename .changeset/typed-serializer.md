---
"dharma-core": minor
---

The `serializer` option is now checked against the state of the store, so a serializer that produces a different state is a type error. `Serializer` and `PersistConfig` take an optional state type parameter, which defaults to `any`, so untyped serializers like `JSON` and `superjson` work as before.
