/**
 * Thrown when a persisted snapshot was saved by a newer version than the serializer knows.
 * This can happen after a rollback, or in a tab still running an older version of the app.
 */
export class SnapshotVersionError extends Error {
  /** The version of the snapshot. */
  readonly version: number;
  /** The current version of the serializer. */
  readonly currentVersion: number;

  constructor(version: number, currentVersion: number) {
    super(
      `[dharma-serializer] The snapshot has version ${version}, but the current version is ${currentVersion}.`,
    );
    this.name = "SnapshotVersionError";
    this.version = version;
    this.currentVersion = currentVersion;
  }
}
