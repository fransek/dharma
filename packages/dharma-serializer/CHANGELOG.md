# dharma-serializer

## 0.1.0

### Minor Changes

- [#156](https://github.com/fransek/dharma/pull/156) [`ea95696`](https://github.com/fransek/dharma/commit/ea95696acc9386d21981f99c3d826f46a8b3c636) Thanks [@fransek](https://github.com/fransek)! - Initial release. `createSerializer` creates a serializer for persisted stores that stores the state with superjson along with a version number, and migrates snapshots saved by older versions. The version is stored beside superjson's output (`{ json, meta, version }`). Versions start at 1, and migrations are added with `.migrate()`, which infers each migration's input from the previous one and adds one to the version. Snapshots saved by the default JSON serializer or by superjson are treated as version 1. Snapshots from newer versions throw a `SnapshotVersionError`. `.transform<TState>({ write, read })` stores a value that differs from the state, e.g. to leave out loading and error states: `write` must return the latest version, and `read` returns the part of the state to update from it, which is shallow-merged into the state (it defaults to the stored value). `.load()` reads and migrates a snapshot, e.g. to test migrations.
