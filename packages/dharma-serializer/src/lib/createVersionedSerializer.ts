import type { Serializer } from "dharma-core";
import defaultSuperjson, { type SuperJSONResult } from "superjson";
import { SnapshotVersionError } from "./SnapshotVersionError";

export type VersionedSerializerOptions = {
  /** The superjson instance to use, e.g. one with custom types registered. Defaults to the default superjson instance. */
  superjson?: Pick<typeof defaultSuperjson, "serialize" | "deserialize">;
};

export type VersionedSerializer<TState> = Serializer<TState> & {
  /** The current version, which is the number of migrations. */
  readonly version: number;
  /**
   * Returns a new serializer with a migration to the next version.
   *
   * @param migration - Upgrades a state of the current version to the next one.
   */
  migrate: <TNext>(
    migration: (state: TState) => TNext,
  ) => VersionedSerializer<TNext>;
};

type Migration = (state: unknown) => unknown;

type VersionedSnapshot = { version: number; state: unknown };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isVersionedSnapshot = (value: unknown): value is VersionedSnapshot =>
  isObject(value) && typeof value.version === "number" && "state" in value;

const create = <TState>(
  migrations: readonly Migration[],
  superjson: NonNullable<VersionedSerializerOptions["superjson"]>,
): VersionedSerializer<TState> => {
  const currentVersion = migrations.length;

  const readSnapshot = (snapshot: string): VersionedSnapshot => {
    const parsed: unknown = JSON.parse(snapshot);

    // Snapshots saved by the default JSON serializer
    if (!isObject(parsed) || !("json" in parsed)) {
      return { version: 0, state: parsed };
    }

    const data = superjson.deserialize(parsed as unknown as SuperJSONResult);

    // Snapshots saved by superjson without a version
    return isVersionedSnapshot(data) ? data : { version: 0, state: data };
  };

  return {
    version: currentVersion,
    stringify: (state) =>
      JSON.stringify(superjson.serialize({ version: currentVersion, state })),
    parse: (snapshot) => {
      const { version, state } = readSnapshot(snapshot);

      if (
        !Number.isInteger(version) ||
        version < 0 ||
        version > currentVersion
      ) {
        throw new SnapshotVersionError(version, currentVersion);
      }

      return migrations
        .slice(version)
        .reduce((prev, migrate) => migrate(prev), state) as TState;
    },
    migrate: <TNext>(migration: (state: TState) => TNext) =>
      create<TNext>([...migrations, migration as Migration], superjson),
  };
};

/**
 * Creates a serializer that stores the state with superjson along with a version number,
 * and migrates snapshots saved by older versions when they are read.
 *
 * Add a migration with `.migrate()` whenever the shape of the state changes.
 * Each migration receives the state returned by the previous one, and the version is the number of migrations.
 *
 * @template TState - The state of version 0. Snapshots saved without a version, e.g. by the default JSON serializer, are treated as version 0.
 * @param options - Options for the serializer.
 * @returns A serializer to pass as the `serializer` option of a persisted store.
 *
 * @example
 * ```ts
 * interface TodoStateV0 {
 *   todos: string[];
 * }
 *
 * interface TodoStateV1 {
 *   todos: string[];
 *   filter: string;
 * }
 *
 * const todoSerializer = createVersionedSerializer<TodoStateV0>().migrate(
 *   (state): TodoStateV1 => ({ ...state, filter: "all" }),
 * );
 * ```
 */
export const createVersionedSerializer = <TState = unknown>({
  superjson = defaultSuperjson,
}: VersionedSerializerOptions = {}): VersionedSerializer<TState> =>
  create<TState>([], superjson);
