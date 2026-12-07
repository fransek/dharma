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

2. Declare an interface for each version of the state, and create the serializer:

```ts
// todoSerializer.ts
import { createVersionedSerializer } from "dharma-serializer";

// Saved before versioning was added
export interface TodoStateV1 {
  items: string[];
}

export interface TodoStateV2 {
  todos: string[];
  filter: string;
}

export type TodoState = TodoStateV2;

export const todoSerializer = createVersionedSerializer<TodoStateV1>().migrate(
  (state): TodoStateV2 => ({ todos: state.items, filter: "all" }),
);
```

3. Use it in a persisted store:

```ts
// todoStore.ts
import { createStore } from "dharma-core";
import { TodoState, todoSerializer } from "./todoSerializer";

const initialState: TodoState = { todos: [], filter: "all" };

export const todoStore = createStore({
  initialState,
  persist: {
    key: "todos",
    serializer: todoSerializer,
  },
});
```

When the state changes again, add an interface for the new version and another `.migrate()` to the end. Each migration receives the state returned by the previous one, and `createStore` checks that the last one returns the state of the store.

### Leaving out values

To store something other than the whole state, end the serializer with `.transform()`. `write` returns the value to store, which must be the latest version, and the stored value is shallow-merged into the state when it's loaded:

```ts
export const todoSerializer = createVersionedSerializer<TodoStoredV1>()
  .migrate((state): TodoStoredV2 => ({ todos: state.items, filter: "all" }))
  .transform<TodoState>({
    write: ({ todos, filter }) => ({ todos, filter }), // leaves out loading
  });
```

Add `read: (stored, state) => ({ ... })` to store part of a nested object or a value in a different shape.

## Documentation

For full documentation, visit [dharma.fransek.dev](https://dharma.fransek.dev/serializer/createversionedserializer).
