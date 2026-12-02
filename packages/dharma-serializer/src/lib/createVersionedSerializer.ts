import type { Serializer } from "dharma-core";
import defaultSuperjson, { type SuperJSONResult } from "superjson";
import { SnapshotVersionError } from "./SnapshotVersionError";

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Upgrades a state from the previous version. */
export type Migration = (state: any) => any;
/* eslint-enable @typescript-eslint/no-explicit-any */

export type VersionedSerializerOptions = {
  /** The current version of the state. A non-negative integer. */
  version: number;
  /**
   * Migrations keyed by the version they upgrade to. `migrations[2]` upgrades a state from version 1 to version 2.
   *
   * Snapshots saved without a version, e.g. by the default JSON serializer, are treated as version 0.
   */
  migrations?: Record<number, Migration>;
  /** The superjson instance to use, e.g. one with custom types registered. Defaults to the default superjson instance. */
  superjson?: Pick<typeof defaultSuperjson, "serialize" | "deserialize">;
};

type VersionedSnapshot = { version: number; state: unknown };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isVersionedSnapshot = (value: unknown): value is VersionedSnapshot =>
  isObject(value) && typeof value.version === "number" && "state" in value;

/**
 * Creates a serializer that stores the state with superjson along with a version number,
 * and migrates snapshots saved by older versions when they are read.
 *
 * @param options - The current version and the migrations to it.
 * @returns A serializer to pass as the `serializer` option of a persisted store.
 *
 * @example
 * ```ts
 * const store = createStore({
 *   persist: true,
 *   key: "todos",
 *   initialState: { todos: [], filter: "all" },
 *   serializer: createVersionedSerializer({
 *     version: 1,
 *     migrations: {
 *       1: (state) => ({ ...state, filter: "all" }),
 *     },
 *   }),
 * });
 * ```
 */
export const createVersionedSerializer = ({
  version: currentVersion,
  migrations = {},
  superjson = defaultSuperjson,
}: VersionedSerializerOptions): Serializer => {
  if (!Number.isInteger(currentVersion) || currentVersion < 0) {
    throw new TypeError(
      `[dharma-serializer] The version must be a non-negative integer, but got ${currentVersion}.`,
    );
  }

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
    stringify: (state) =>
      JSON.stringify(superjson.serialize({ version: currentVersion, state })),
    parse: (snapshot) => {
      let { version, state } = readSnapshot(snapshot);

      if (
        !Number.isInteger(version) ||
        version < 0 ||
        version > currentVersion
      ) {
        throw new SnapshotVersionError(version, currentVersion);
      }

      while (version < currentVersion) {
        const migrate = migrations[version + 1];

        if (!migrate) {
          throw new Error(
            `[dharma-serializer] No migration was found from version ${version} to ${version + 1}.`,
          );
        }

        state = migrate(state);
        version++;
      }

      return state;
    },
  };
};
