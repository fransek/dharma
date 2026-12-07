import type { Serializer } from "dharma-core";
import defaultSuperjson, { type SuperJSONResult } from "superjson";
import { SnapshotVersionError } from "./SnapshotVersionError";

export type VersionedSerializerOptions = {
  /** The superjson instance to use, e.g. one with custom types registered. Defaults to the default superjson instance. */
  superjson?: Pick<typeof defaultSuperjson, "serialize" | "deserialize">;
};

/**
 * Converts between the state of a store and the latest stored version.
 *
 * Without `read`, the stored value is shallow-merged into the state, which requires it to be part of the state.
 */
export type TransformOptions<TState, TStored> = {
  /** Returns the value to store, which must be the latest version. */
  write: (state: TState) => TStored;
} & ([TStored] extends [Partial<TState>]
  ? {
      /**
       * Returns the part of the state to update from a stored value when it is loaded.
       * It is shallow-merged into the state, like `set`. Defaults to the stored value.
       */
      read?: (stored: TStored, state: TState) => Partial<TState>;
    }
  : {
      /**
       * Returns the part of the state to update from a stored value when it is loaded.
       * It is shallow-merged into the state, like `set`.
       */
      read: (stored: TStored, state: TState) => Partial<TState>;
    });

/** A versioned serializer with a transform, which connects the latest stored version to the state of a store. */
export type TransformedSerializer<TState> = Serializer<TState> & {
  /** The current version, which is the number of migrations plus one. The first version is 1. */
  readonly version: number;
  /**
   * Reads a snapshot, migrates it to the latest version, and applies it to a state with `read`.
   *
   * @param snapshot - A snapshot saved by this serializer or an older version of it.
   * @param state - The state to apply the snapshot to.
   */
  load: (snapshot: string, state: TState) => TState;
};

export type VersionedSerializer<TStored> = Omit<
  Serializer<TStored>,
  "parse"
> & {
  /** Reads a snapshot and migrates it to the latest version. */
  parse: (snapshot: string) => TStored;
  /** The current version, which is the number of migrations plus one. The first version is 1. */
  readonly version: number;
  /**
   * Returns a new serializer with a migration to the next version.
   *
   * @param migration - Upgrades a stored value of the current version to the next one.
   */
  migrate: <TNext>(
    migration: (stored: TStored) => TNext,
  ) => VersionedSerializer<TNext>;
  /**
   * Returns a serializer for a state that differs from the stored value, e.g. to leave out values that shouldn't be persisted.
   * Add it after the migrations: `write` must return the latest version, and `read` receives it.
   *
   * @template TState - The state of the store.
   * @param options - The `write` and `read` transforms.
   */
  transform: <TState extends object>(
    options: TransformOptions<TState, TStored>,
  ) => TransformedSerializer<TState>;
  /**
   * Reads a snapshot and migrates it to the latest version.
   *
   * @param snapshot - A snapshot saved by this serializer or an older version of it.
   */
  load: (snapshot: string) => TStored;
};

type Migration = (state: unknown) => unknown;

type VersionedSnapshot = { version: number; state: unknown };

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const create = <TStored>(
  migrations: readonly Migration[],
  superjson: NonNullable<VersionedSerializerOptions["superjson"]>,
): VersionedSerializer<TStored> => {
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

  const stringify = (stored: TStored) =>
    JSON.stringify({
      ...superjson.serialize(stored),
      version: currentVersion,
    });

  const load = (snapshot: string) => {
    const { version, state } = readSnapshot(snapshot);

    if (!Number.isInteger(version) || version < 1 || version > currentVersion) {
      throw new SnapshotVersionError(version, currentVersion);
    }

    return migrations
      .slice(version - 1)
      .reduce((prev, migrate) => migrate(prev), state) as TStored;
  };

  const transform = <TState extends object>({
    write,
    read = (stored) => stored as Partial<TState>,
  }: {
    write: (state: TState) => TStored;
    read?: (stored: TStored, state: TState) => Partial<TState>;
  }): TransformedSerializer<TState> => {
    const apply = (stored: TStored, state: TState): TState => ({
      ...state,
      ...read(stored, state),
    });

    return {
      version: currentVersion,
      stringify: (state) => stringify(write(state)),
      parse: (snapshot) => {
        const stored = load(snapshot);
        // Derives the loaded state from the current state, so values that aren't stored are kept
        return (state) => apply(stored, state);
      },
      load: (snapshot, state) => apply(load(snapshot), state),
    };
  };

  return {
    version: currentVersion,
    stringify,
    parse: load,
    load,
    migrate: <TNext>(migration: (stored: TStored) => TNext) =>
      create<TNext>([...migrations, migration as Migration], superjson),
    transform: transform as VersionedSerializer<TStored>["transform"],
  };
};

/**
 * Creates a serializer that stores the state with superjson along with a version number,
 * and migrates snapshots saved by older versions when they are read.
 *
 * Add a migration with `.migrate()` whenever the shape of the stored value changes.
 * Each migration receives the value returned by the previous one. The first version is 1, and each migration adds one.
 * To store a value that differs from the state, e.g. to leave out values, end with `.transform()`.
 *
 * @template TStored - The stored value of version 1. Snapshots saved without a version, e.g. by the default JSON serializer, are treated as version 1.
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
export const createVersionedSerializer = <TStored = unknown>({
  superjson = defaultSuperjson,
}: VersionedSerializerOptions = {}): VersionedSerializer<TStored> =>
  create<TStored>([], superjson);
