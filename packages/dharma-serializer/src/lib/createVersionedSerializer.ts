import type { Serializer } from "dharma-core";
import defaultSuperjson, { type SuperJSONResult } from "superjson";
import { SnapshotVersionError } from "./SnapshotVersionError";

export type VersionedSerializerOptions = {
  /** The superjson instance to use, e.g. one with custom types registered. Defaults to the default superjson instance. */
  superjson?: Pick<typeof defaultSuperjson, "serialize" | "deserialize">;
};

export type VersionedSerializer<TState> = Serializer<TState> & {
  /** The current version, which is the number of migrations plus one. The first version is 1. */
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

const create = <TState>(
  migrations: readonly Migration[],
  superjson: NonNullable<VersionedSerializerOptions["superjson"]>,
): VersionedSerializer<TState> => {
  const currentVersion = migrations.length + 1;

  const readSnapshot = (snapshot: string): VersionedSnapshot => {
    const parsed: unknown = JSON.parse(snapshot);

    // Snapshots saved by the default JSON serializer are treated as version 1
    if (!isObject(parsed) || !("json" in parsed)) {
      return { version: 1, state: parsed };
    }

    const { json, meta, version = 1 } = parsed;
    const state = superjson.deserialize({ json, meta } as SuperJSONResult);

    // Snapshots saved by superjson without a version are treated as version 1
    return { version: version as number, state };
  };

  return {
    version: currentVersion,
    stringify: (state) =>
      JSON.stringify({
        ...superjson.serialize(state),
        version: currentVersion,
      }),
    parse: (snapshot) => {
      const { version, state } = readSnapshot(snapshot);

      if (
        !Number.isInteger(version) ||
        version < 1 ||
        version > currentVersion
      ) {
        throw new SnapshotVersionError(version, currentVersion);
      }

      return migrations
        .slice(version - 1)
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
 * Each migration receives the state returned by the previous one. The first version is 1, and each migration adds one.
 *
 * @template TState - The state of version 1. Snapshots saved without a version, e.g. by the default JSON serializer, are treated as version 1.
 * @param options - Options for the serializer.
 * @returns A serializer to pass as the `serializer` option of a persisted store.
 *
 * @example
 * ```ts
 * interface TodoStateV1 {
 *   todos: string[];
 * }
 *
 * interface TodoStateV2 {
 *   todos: string[];
 *   filter: string;
 * }
 *
 * const todoSerializer = createVersionedSerializer<TodoStateV1>().migrate(
 *   (state): TodoStateV2 => ({ ...state, filter: "all" }),
 * );
 * ```
 */
export const createVersionedSerializer = <TState = unknown>({
  superjson = defaultSuperjson,
}: VersionedSerializerOptions = {}): VersionedSerializer<TState> =>
  create<TState>([], superjson);
