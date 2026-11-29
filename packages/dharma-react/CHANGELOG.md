# dharma-react

## 0.10.2

### Patch Changes

- [#153](https://github.com/fransek/dharma/pull/153) [`85393a9`](https://github.com/fransek/dharma/commit/85393a9f65b050353d0420a4d3af1255199d6e1b) Thanks [@fransek](https://github.com/fransek)! - Fix module format detection and ESM type declarations. The packages now declare `"type": "module"` and mark `dist/cjs` as CommonJS, so Node no longer has to guess the format of the ESM build. ESM declarations use explicit `.js` extensions, so they resolve under `moduleResolution: node16`/`nodenext`.

## 0.10.1

### Patch Changes

- [#143](https://github.com/fransek/dharma/pull/143) [`ceee0c5`](https://github.com/fransek/dharma/commit/ceee0c5069456768f13460b2f1b9411546e87c76) Thanks [@fransek](https://github.com/fransek)! - `useStoreContext` now returns a stable reference while the store and selected state are unchanged.

## 0.10.0

### Minor Changes

- [#138](https://github.com/fransek/dharma/pull/138) [`4f6d445`](https://github.com/fransek/dharma/commit/4f6d445fd9737ea2e7e2a36586237e54a4141c9c) Thanks [@fransek](https://github.com/fransek)! - Extended `useStoreContext` to return the full store API along with the reactive state

## 0.9.1

### Patch Changes

- Updated dependencies [[`70553a7`](https://github.com/fransek/dharma/commit/70553a7ad73ba152622991e0c5a208e0fe55b29b), [`70553a7`](https://github.com/fransek/dharma/commit/70553a7ad73ba152622991e0c5a208e0fe55b29b)]:
  - dharma-core@0.13.0

## 0.9.0

### Minor Changes

- [#127](https://github.com/fransek/dharma/pull/127) [`042a3f2`](https://github.com/fransek/dharma/commit/042a3f22f516018fca032808573166785fcb19b8) Thanks [@fransek](https://github.com/fransek)! - Extended store API, including set, reset, and initialState

### Patch Changes

- Updated dependencies [[`042a3f2`](https://github.com/fransek/dharma/commit/042a3f22f516018fca032808573166785fcb19b8), [`042a3f2`](https://github.com/fransek/dharma/commit/042a3f22f516018fca032808573166785fcb19b8)]:
  - dharma-core@0.12.0

## 0.8.5

### Patch Changes

- Updated dependencies [[`02c5547`](https://github.com/fransek/dharma/commit/02c55471184a900bb6956095aafe8ad971971755)]:
  - dharma-core@0.11.1

## 0.8.4

### Patch Changes

- [#111](https://github.com/fransek/dharma/pull/111) [`d5e6697`](https://github.com/fransek/dharma/commit/d5e66979cd504d691cf9f884d9f48ff97e2699c6) Thanks [@fransek](https://github.com/fransek)! - adjusted peer dependencies

## 0.8.3

### Patch Changes

- [#107](https://github.com/fransek/dharma/pull/107) [`09355e5`](https://github.com/fransek/dharma/commit/09355e5420b6de7ab6e5170f85a39013b70527c5) Thanks [@fransek](https://github.com/fransek)! - updated readme

## 0.8.2

### Patch Changes

- [#105](https://github.com/fransek/dharma/pull/105) [`0829d7f`](https://github.com/fransek/dharma/commit/0829d7f8f271759f8ec6709b459ad4adf1354ae7) Thanks [@fransek](https://github.com/fransek)! - added package keywords

## 0.8.1

### Patch Changes

- [#100](https://github.com/fransek/dharma/pull/100) [`8238a60`](https://github.com/fransek/dharma/commit/8238a60bf3cee54327ce3cde54ef05c839744891) Thanks [@fransek](https://github.com/fransek)! - added package description

## 0.8.0

### Minor Changes

- [#93](https://github.com/fransek/dharma/pull/93) [`544d1cc`](https://github.com/fransek/dharma/commit/544d1ccb2ac5e6d9ff8764fa3eaa533c00b9839d) Thanks [@fransek](https://github.com/fransek)! - store context api reworked

## 0.7.2

### Patch Changes

- [#90](https://github.com/fransek/dharma/pull/90) [`7d53888`](https://github.com/fransek/dharma/commit/7d53888c7e04e55ab919a7fa4f25eb5611337b95) Thanks [@fransek](https://github.com/fransek)! - improved types for dharma-react context api

## 0.7.1

### Patch Changes

- [#86](https://github.com/fransek/dharma/pull/86) [`6bd5dfc`](https://github.com/fransek/dharma/commit/6bd5dfc977d2385569ea119fe650a45f30ded8fc) Thanks [@fransek](https://github.com/fransek)! - modified package structure

## 0.7.0

### Minor Changes

- [#79](https://github.com/fransek/dharma/pull/79) [`c9d0a43`](https://github.com/fransek/dharma/commit/c9d0a4301dcad416fbe8080c1209b919a917af73) Thanks [@fransek](https://github.com/fransek)! - support for atomic states (non-object states)

- [#81](https://github.com/fransek/dharma/pull/81) [`d57ef7e`](https://github.com/fransek/dharma/commit/d57ef7e90983ec515927e032e4a7ede07bc7bff7) Thanks [@fransek](https://github.com/fransek)! - deep equality checker moved to dharma-core

### Patch Changes

- [#85](https://github.com/fransek/dharma/pull/85) [`d524cd3`](https://github.com/fransek/dharma/commit/d524cd38b4ce4a5fc009b60826e543a4ff7a4ebc) Thanks [@fransek](https://github.com/fransek)! - replaced most jsdoc content with links to the external documentation.

## 0.6.0

### Minor Changes

- [#62](https://github.com/fransek/dharma/pull/62) [`a1e8b17`](https://github.com/fransek/dharma/commit/a1e8b1774716e9a581a0f65f2695479c5ed4df76) Thanks [@fransek](https://github.com/fransek)! - stores no longer expose set and reset methods

## 0.5.0

### Minor Changes

- [#59](https://github.com/fransek/dharma/pull/59) [`c41cc6b`](https://github.com/fransek/dharma/commit/c41cc6b23e713b8ede38e7a8d6db209431d6ed23) Thanks [@fransek](https://github.com/fransek)! - useStoreContext returns reset function

### Patch Changes

- [#59](https://github.com/fransek/dharma/pull/59) [`c41cc6b`](https://github.com/fransek/dharma/commit/c41cc6b23e713b8ede38e7a8d6db209431d6ed23) Thanks [@fransek](https://github.com/fransek)! - jsdoc updates

## 0.4.3

### Patch Changes

- [#36](https://github.com/fransek/dharma/pull/36) [`375f232`](https://github.com/fransek/dharma/commit/375f2329793b7993b5ac960fbc4583c798e0f060) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Update JSDoc examples to use current createStore API and remove reset actions

## 0.4.2

### Patch Changes

- [#32](https://github.com/fransek/dharma/pull/32) [`5f2988b`](https://github.com/fransek/dharma/commit/5f2988bdacd3841f6810eeebb21c2004b3d36378) Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Refactor useStore: rename getState to getSelection and change parameter destructuring for better readability

## 0.4.1

### Patch Changes

- [#11](https://github.com/fransek/dharma/pull/11) [`02d9045`](https://github.com/fransek/dharma/commit/02d90457696dc1c2921c4e1d2e74b33234f96baf) Thanks [@fransek](https://github.com/fransek)! - jsdoc updates

## 0.4.0

### Minor Changes

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - useStore no longer returns store actions

### Patch Changes

- [#8](https://github.com/fransek/dharma/pull/8) [`2060d71`](https://github.com/fransek/dharma/commit/2060d71fbbecba7d37f658f03fdfd9d1f49bc275) Thanks [@fransek](https://github.com/fransek)! - jsdoc update

## 0.3.0

### Minor Changes

- [#6](https://github.com/fransek/dharma/pull/6) [`4eaa8c1`](https://github.com/fransek/dharma/commit/4eaa8c15499e1d3d7d1001d6eb2da0157fbae56d) Thanks [@fransek](https://github.com/fransek)! - createStoreContext - instantiate renamed to createStore

### Patch Changes

- Updated dependencies [[`4eaa8c1`](https://github.com/fransek/dharma/commit/4eaa8c15499e1d3d7d1001d6eb2da0157fbae56d), [`4eaa8c1`](https://github.com/fransek/dharma/commit/4eaa8c15499e1d3d7d1001d6eb2da0157fbae56d)]:
  - dharma-core@0.3.0

## 0.2.1

### Patch Changes

- [`5a2baf4`](https://github.com/fransek/dharma/commit/5a2baf45d39fedff77eadf9006ce5b451f35127c) Thanks [@fransek](https://github.com/fransek)! - Updated deep equality check to work with identical arrays

- [#4](https://github.com/fransek/dharma/pull/4) [`706c988`](https://github.com/fransek/dharma/commit/706c98838bbd033d20dbff6e41595ac5b0d69ad2) Thanks [@fransek](https://github.com/fransek)! - Updated some jsdoc comments

- Updated dependencies [[`706c988`](https://github.com/fransek/dharma/commit/706c98838bbd033d20dbff6e41595ac5b0d69ad2)]:
  - dharma-core@0.2.1

## 0.2.0

### Minor Changes

- [`8c5d2a3`](https://github.com/fransek/dharma/commit/8c5d2a3e25559c32536549eb7b04bceab07aa0cd) Thanks [@fransek](https://github.com/fransek)! - Simplified API and minor configuration tweaks
