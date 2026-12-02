# dharma-serializer

[![Version](https://img.shields.io/npm/v/dharma-serializer)](https://npmjs.com/package/dharma-serializer)
[![Downloads](https://img.shields.io/npm/dm/dharma-serializer.svg)](https://npmjs.com/package/dharma-serializer)
[![Minzipped size](https://img.shields.io/bundlephobia/minzip/dharma-serializer)](https://bundlephobia.com/package/dharma-serializer)

dharma-serializer provides a serializer for persisted dharma-core stores. It stores the state with [superjson](https://github.com/flightcontrolhq/superjson) along with a version number, and migrates snapshots saved by older versions of your app.

## Getting started

1. Install the packages:

```sh
npm install dharma-core dharma-serializer
# or
pnpm add dharma-core dharma-serializer
# or
yarn add dharma-core dharma-serializer
```

2. Create a persisted store with a versioned serializer:

```ts
import { createStore } from "dharma-core";
import { createVersionedSerializer } from "dharma-serializer";

export const store = createStore({
  persist: true,
  key: "todos",
  initialState: { todos: [] as string[], filter: "all" },
  // Version 0 was saved before versioning was added
  serializer: createVersionedSerializer<{ items: string[] }>().migrate(
    (state) => ({ todos: state.items, filter: "all" }),
  ),
});
```

When the state changes again, add another `.migrate()` to the end. Each migration receives the state returned by the previous one, and `createStore` checks that the last one returns the state of the store.

## Documentation

For full documentation, visit [dharma.fransek.dev](https://dharma.fransek.dev/serializer/createversionedserializer).
