# dharma-core

## 0.17.0

### Minor Changes

- [#158](https://github.com/fransek/dharma/pull/158) [`c851ad8`](https://github.com/fransek/dharma/commit/c851ad89e011064cfff7f8e2c55f5b535d018c73) Thanks [@fransek](https://github.com/fransek)! - **Breaking:** the persistence options are now grouped in the `persist` option. Instead of `persist: true` with `key`, `storage`, `serializer`, `syncWithStorageOn` and `onStorageError` at the top level of the config, pass them in an object:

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

  `persist: false` and leaving `persist` out still disable persistence. The options are typed as `PersistOptions`. The `PersistConfig` and `NoPersistConfig` types are removed.

- [#157](https://github.com/fransek/dharma/pull/157) [`2c79748`](https://github.com/fransek/dharma/commit/2c797486f0d4c519732b881c327767639b124f71) Thanks [@fransek](https://github.com/fransek)! - A serializer's `parse` may now return a function that receives the current state and returns the loaded state. It is applied like an updater passed to `set`, which lets a serializer keep values that aren't stored, e.g. the transforms of `dharma-serializer`.

- [#156](https://github.com/fransek/dharma/pull/156) [`ea95696`](https://github.com/fransek/dharma/commit/ea95696acc9386d21981f99c3d826f46a8b3c636) Thanks [@fransek](https://github.com/fransek)! - The `serializer` option is now checked against the state of the store, so a serializer that produces a different state is a type error. `Serializer` takes an optional state type parameter, which defaults to `any`, so untyped serializers like `JSON` and `superjson` work as before.

## 0.16.1

### Patch Changes

- [#153](https://github.com/fransek/dharma/pull/153) [`85393a9`](https://github.com/fransek/dharma/commit/85393a9f65b050353d0420a4d3af1255199d6e1b) Thanks [@fransek](https://github.com/fransek)! - Fix module format detection and ESM type declarations. The packages now declare `"type": "module"` and mark `dist/cjs` as CommonJS, so Node no longer has to guess the format of the ESM build. ESM declarations use explicit `.js` extensions, so they resolve under `moduleResolution: node16`/`nodenext`.

## 0.16.0

### Minor Changes

- [#149](https://github.com/fransek/dharma/pull/149) [`caf5a4c`](https://github.com/fransek/dharma/commit/caf5a4ca43a6ca3a4cd7eb6e85346751c2ec15f6) Thanks [@fransek](https://github.com/fransek)! - **Breaking:** Remove the deprecated `state` field from the context passed to `onLoad`, `onAttach`, `onDetach` and `onChange`. Use `get()` instead.

  Hooks and actions now receive the same readonly `StateContext`. `StoreEventContext` and `ActionContext` are deprecated aliases of `StateContext`.

## 0.15.0

### Minor Changes

- [#147](https://github.com/fransek/dharma/pull/147) [`4b5d3af`](https://github.com/fransek/dharma/commit/4b5d3af5010c9ce4f9d0270cba684535bf0e0d9a) Thanks [@fransek](https://github.com/fransek)! - Add `get` to the context passed to `onLoad`, `onAttach`, `onDetach` and `onChange`, and deprecate `state`.

  `state` is a snapshot taken when the hook is invoked, so it goes stale after calling `set` or `reset`, or after an `await`. `get()` always returns the current state. Replace `({ state }) => ...` with `({ get }) => { const state = get(); ... }`.

- [#147](https://github.com/fransek/dharma/pull/147) [`4b5d3af`](https://github.com/fransek/dharma/commit/4b5d3af5010c9ce4f9d0270cba684535bf0e0d9a) Thanks [@fransek](https://github.com/fransek)! - **Breaking:** Notify subscribers of `set` and `reset` calls made asynchronously inside `onChange`.

  Previously, `onChange` received a silent `set`, so changes made after an `await` updated the state without notifying subscribers, persisting, or invoking `onChange`. Now only calls made synchronously inside `onChange` are folded into the current change. Asynchronous calls are regular changes and trigger `onChange` again, so guard them to avoid an infinite loop.

- [#147](https://github.com/fransek/dharma/pull/147) [`4b5d3af`](https://github.com/fransek/dharma/commit/4b5d3af5010c9ce4f9d0270cba684535bf0e0d9a) Thanks [@fransek](https://github.com/fransek)! - `Serializer` is no longer generic. Like `JSON`, `stringify` takes `any` and `parse` returns `any`.

## 0.14.0

### Minor Changes

- [#143](https://github.com/fransek/dharma/pull/143) [`ceee0c5`](https://github.com/fransek/dharma/commit/ceee0c5069456768f13460b2f1b9411546e87c76) Thanks [@fransek](https://github.com/fransek)! - - `set` and `reset` no longer notify subscribers or call `onChange` when the state is unchanged, e.g. `set((state) => state)`. `merge` returns the current state itself in that case.
  - Derived stores now stay up to date when not mounted.
  - Effects created with `createEffect` now run again when remounted.
  - Persisted stores now sync with changes made in other tabs via the `storage` event.
  - Async storage no longer overwrites state set while it was being read.
  - `StorageAPI` now accepts any `PromiseLike`, not just native promises.
  - Persisted stores no longer throw on subscribe in React Native, where `window` exists without `addEventListener`.

- [#144](https://github.com/fransek/dharma/pull/144) [`cd4be9b`](https://github.com/fransek/dharma/commit/cd4be9be6b5499971d69856519242ab092ff63ff) Thanks [@fransek](https://github.com/fransek)! - Added the `onStorageError` option for handling persistence errors, along with the exported `StorageUnavailableError` class. Storage errors are no longer logged to the console, so use `onStorageError` to surface them.

### Patch Changes

- [#141](https://github.com/fransek/dharma/pull/141) [`c340dcd`](https://github.com/fransek/dharma/commit/c340dcdebf6ee38f5ad6051f5390e587a99abf3f) Thanks [@fransek](https://github.com/fransek)! - Fixed several persistence and subscription bugs: changes made in `onChange` are now persisted, async storage write errors are caught, inaccessible `localStorage` no longer throws, storage returning non-native thenables is now supported, and calling an unsubscribe function twice no longer triggers `onDetach` twice. Improved `deeplyEquals` performance for objects with many keys.

## 0.13.0

### Minor Changes

- [#130](https://github.com/fransek/dharma/pull/130) [`70553a7`](https://github.com/fransek/dharma/commit/70553a7ad73ba152622991e0c5a208e0fe55b29b) Thanks [@fransek](https://github.com/fransek)! - Changing the initial state of a persistent store no longer deletes the current snapshot

- [#130](https://github.com/fransek/dharma/pull/130) [`70553a7`](https://github.com/fransek/dharma/commit/70553a7ad73ba152622991e0c5a208e0fe55b29b) Thanks [@fransek](https://github.com/fransek)! - Persistent stores will now sync with storage on load, but setting the new `syncWithStorageOn` option to "attach" will result in the old behavior

## 0.12.0

### Minor Changes

- [#127](https://github.com/fransek/dharma/pull/127) [`042a3f2`](https://github.com/fransek/dharma/commit/042a3f22f516018fca032808573166785fcb19b8) Thanks [@fransek](https://github.com/fransek)! - Simplifies the derived store API

- [#127](https://github.com/fransek/dharma/pull/127) [`042a3f2`](https://github.com/fransek/dharma/commit/042a3f22f516018fca032808573166785fcb19b8) Thanks [@fransek](https://github.com/fransek)! - Extended store API, including set, reset, and initialState

## 0.11.1

### Patch Changes

- [#125](https://github.com/fransek/dharma/pull/125) [`02c5547`](https://github.com/fransek/dharma/commit/02c55471184a900bb6956095aafe8ad971971755) Thanks [@fransek](https://github.com/fransek)! - event handlers now fire after storage hooks

## 0.11.0

### Minor Changes

- [#107](https://github.com/fransek/dharma/pull/107) [`09355e5`](https://github.com/fransek/dharma/commit/09355e5420b6de7ab6e5170f85a39013b70527c5) Thanks [@fransek](https://github.com/fransek)! - renamed defineActions to actions

### Patch Changes

- [#110](https://github.com/fransek/dharma/pull/110) [`f06b47e`](https://github.com/fransek/dharma/commit/f06b47e53cdc1c5f13985b0bf47768362f604d27) Thanks [@fransek](https://github.com/fransek)! - actions type renamed to StoreActions

## 0.10.2

### Patch Changes

- [#105](https://github.com/fransek/dharma/pull/105) [`0829d7f`](https://github.com/fransek/dharma/commit/0829d7f8f271759f8ec6709b459ad4adf1354ae7) Thanks [@fransek](https://github.com/fransek)! - renamed StateHandler type to ActionContext

- [#105](https://github.com/fransek/dharma/pull/105) [`0829d7f`](https://github.com/fransek/dharma/commit/0829d7f8f271759f8ec6709b459ad4adf1354ae7) Thanks [@fransek](https://github.com/fransek)! - added package keywords

## 0.10.1

### Patch Changes

- [#100](https://github.com/fransek/dharma/pull/100) [`8238a60`](https://github.com/fransek/dharma/commit/8238a60bf3cee54327ce3cde54ef05c839744891) Thanks [@fransek](https://github.com/fransek)! - added package description

## 0.10.0

### Minor Changes

- [#92](https://github.com/fransek/dharma/pull/92) [`8188815`](https://github.com/fransek/dharma/commit/8188815d8fec850fb46fbc3d5a03dc9f3165bb31) Thanks [@fransek](https://github.com/fransek)! - createEffect: a new utility that creates a side-effect

### Patch Changes

- [#92](https://github.com/fransek/dharma/pull/92) [`8188815`](https://github.com/fransek/dharma/commit/8188815d8fec850fb46fbc3d5a03dc9f3165bb31) Thanks [@fransek](https://github.com/fransek)! - derive: mount returns the unmount function

## 0.9.1

### Patch Changes

- [#86](https://github.com/fransek/dharma/pull/86) [`6bd5dfc`](https://github.com/fransek/dharma/commit/6bd5dfc977d2385569ea119fe650a45f30ded8fc) Thanks [@fransek](https://github.com/fransek)! - modified package structure

## 0.9.0

### Minor Changes

- [#79](https://github.com/fransek/dharma/pull/79) [`c9d0a43`](https://github.com/fransek/dharma/commit/c9d0a4301dcad416fbe8080c1209b919a917af73) Thanks [@fransek](https://github.com/fransek)! - support for atomic states (non-object states)

- [#81](https://github.com/fransek/dharma/pull/81) [`d57ef7e`](https://github.com/fransek/dharma/commit/d57ef7e90983ec515927e032e4a7ede07bc7bff7) Thanks [@fransek](https://github.com/fransek)! - derive: a new utility that creates a derived store from another

### Patch Changes

- [#85](https://github.com/fransek/dharma/pull/85) [`d524cd3`](https://github.com/fransek/dharma/commit/d524cd38b4ce4a5fc009b60826e543a4ff7a4ebc) Thanks [@fransek](https://github.com/fransek)! - replaced most jsdoc content with links to the external documentation.

- [#84](https://github.com/fransek/dharma/pull/84) [`b93dd82`](https://github.com/fransek/dharma/commit/b93dd8233fb91df6494552d60c45955f2247585a) Thanks [@fransek](https://github.com/fransek)! - store actions now default to undefined instead of empty object

## 0.8.0

### Minor Changes

- [#62](https://github.com/fransek/dharma/pull/62) [`a1e8b17`](https://github.com/fransek/dharma/commit/a1e8b1774716e9a581a0f65f2695479c5ed4df76) Thanks [@fransek](https://github.com/fransek)! - stores no longer expose set and reset methods

## 0.7.1

### Patch Changes

- [#59](https://github.com/fransek/dharma/pull/59) [`c41cc6b`](https://github.com/fransek/dharma/commit/c41cc6b23e713b8ede38e7a8d6db209431d6ed23) Thanks [@fransek](https://github.com/fransek)! - jsdoc updates

- [#48](https://github.com/fransek/dharma/pull/48) [`f176a98`](https://github.com/fransek/dharma/commit/f176a98a041b1496b4818515cf7214d3fc32b431) Thanks [@fransek](https://github.com/fransek)! - Renamed StoreEventHandler to StoreEventListener

## 0.7.0

### Minor Changes

- [#40](https://github.com/fransek/dharma/pull/40) [`df3f121`](https://github.com/fransek/dharma/commit/df3f121c839dcfb4236be3e6c61de368f9bee03b) Thanks [@fransek](https://github.com/fransek)! - createStore now supports async storage

### Patch Changes

- [#36](https://github.com/fransek/dharma/pull/36) [`375f232`](https://github.com/fransek/dharma/commit/375f2329793b7993b5ac960fbc4583c798e0f060) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Update JSDoc examples to use current createStore API

## 0.6.1

### Patch Changes

- [#26](https://github.com/fransek/dharma/pull/26) [`8a0b22e`](https://github.com/fransek/dharma/commit/8a0b22e3464841bf66b405df9aaf05acdf381673) Thanks [@fransek](https://github.com/fransek)! - Refactored createStore for better readability

## 0.6.0

### Minor Changes

- [#24](https://github.com/fransek/dharma/pull/24) [`e906944`](https://github.com/fransek/dharma/commit/e90694435d35b2805b564af2318f3d43e454c88e) Thanks [@fransek](https://github.com/fransek)! - Removed createPersistentStore and extended createStore to handle persistent state

## 0.5.0

### Minor Changes

- [#11](https://github.com/fransek/dharma/pull/11) [`02d9045`](https://github.com/fransek/dharma/commit/02d90457696dc1c2921c4e1d2e74b33234f96baf) Thanks [@fransek](https://github.com/fransek)! - createPersistentStorage: The storage option now only supports storage objects (previously "local" and "session")

### Patch Changes

- [#11](https://github.com/fransek/dharma/pull/11) [`02d9045`](https://github.com/fransek/dharma/commit/02d90457696dc1c2921c4e1d2e74b33234f96baf) Thanks [@fransek](https://github.com/fransek)! - createPersistentStorage now works in non-browser environments if a storage is provided

- [#11](https://github.com/fransek/dharma/pull/11) [`02d9045`](https://github.com/fransek/dharma/commit/02d90457696dc1c2921c4e1d2e74b33234f96baf) Thanks [@fransek](https://github.com/fransek)! - jsdoc updates

## 0.4.0

### Minor Changes

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - Event handler and actions arguments consolidated to an object

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - Consolidated createStore arguments to one configuration object

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - Added reset function to store event handlers

### Patch Changes

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - onAttach is now invoked before the first listener subscribes

## 0.3.0

### Minor Changes

- [#6](https://github.com/fransek/dharma/pull/6) [`4eaa8c1`](https://github.com/fransek/dharma/commit/4eaa8c15499e1d3d7d1001d6eb2da0157fbae56d) Thanks [@fransek](https://github.com/fransek)! - Listeners are now invoked upon subscribing

- [#6](https://github.com/fransek/dharma/pull/6) [`4eaa8c1`](https://github.com/fransek/dharma/commit/4eaa8c15499e1d3d7d1001d6eb2da0157fbae56d) Thanks [@fransek](https://github.com/fransek)! - Store listeners receive the current state through a function parameter

## 0.2.1

### Patch Changes

- [#4](https://github.com/fransek/dharma/pull/4) [`706c988`](https://github.com/fransek/dharma/commit/706c98838bbd033d20dbff6e41595ac5b0d69ad2) Thanks [@fransek](https://github.com/fransek)! - Updated some jsdoc comments

## 0.2.0

### Minor Changes

- [`8c5d2a3`](https://github.com/fransek/dharma/commit/8c5d2a3e25559c32536549eb7b04bceab07aa0cd) Thanks [@fransek](https://github.com/fransek)! - Simplified API and minor configuration tweaks
