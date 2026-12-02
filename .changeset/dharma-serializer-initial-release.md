---
"dharma-serializer": minor
---

Initial release. `createVersionedSerializer` creates a serializer for persisted stores that stores the state with superjson along with a version number, and migrates snapshots saved by older versions. Migrations are added with `.migrate()`, which infers each migration's input from the previous one, and the version is the number of migrations. Snapshots saved by the default JSON serializer or by superjson are treated as version 0. Snapshots from newer versions throw a `SnapshotVersionError`.
