import { createStore } from "dharma-core";
import { SuperJSON } from "superjson";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createVersionedSerializer } from "./createVersionedSerializer";
import { SnapshotVersionError } from "./SnapshotVersionError";

describe("createVersionedSerializer", () => {
  it("should round trip values that JSON can't represent", () => {
    const serializer = createVersionedSerializer({ version: 0 });
    const state = {
      date: new Date("2026-01-01"),
      map: new Map([["a", 1]]),
      set: new Set([1, 2]),
      big: BigInt(1),
    };
    expect(serializer.parse(serializer.stringify(state))).toEqual(state);
  });

  it("should store the version with the state", () => {
    const serializer = createVersionedSerializer({ version: 3 });
    expect(JSON.parse(serializer.stringify({ count: 1 }))).toEqual({
      json: { version: 3, state: { count: 1 } },
    });
  });

  it("should load snapshots of the current version as is", () => {
    const migrate = vi.fn();
    const serializer = createVersionedSerializer({
      version: 1,
      migrations: { 1: migrate },
    });
    const snapshot = serializer.stringify({ count: 1 });
    expect(serializer.parse(snapshot)).toEqual({ count: 1 });
    expect(migrate).not.toHaveBeenCalled();
  });

  it("should treat JSON snapshots as version 0", () => {
    const serializer = createVersionedSerializer({
      version: 1,
      migrations: { 1: (state) => ({ total: state.count }) },
    });
    expect(serializer.parse(JSON.stringify({ count: 1 }))).toEqual({
      total: 1,
    });
  });

  it("should treat JSON snapshots that aren't objects as version 0", () => {
    const serializer = createVersionedSerializer({
      version: 1,
      migrations: { 1: (state) => ({ items: state }) },
    });
    expect(serializer.parse(JSON.stringify([1, 2]))).toEqual({
      items: [1, 2],
    });
  });

  it("should treat unversioned superjson snapshots as version 0", () => {
    const serializer = createVersionedSerializer({
      version: 1,
      migrations: { 1: (state) => ({ ...state, migrated: true }) },
    });
    const date = new Date("2026-01-01");
    expect(serializer.parse(SuperJSON.stringify({ date }))).toEqual({
      date,
      migrated: true,
    });
  });

  it("should run the migrations in order", () => {
    const calls: number[] = [];
    const serializer = createVersionedSerializer({
      version: 3,
      migrations: {
        3: (state) => (calls.push(3), { ...state, c: true }),
        1: (state) => (calls.push(1), { ...state, a: true }),
        2: (state) => (calls.push(2), { ...state, b: true }),
      },
    });
    const v1 = createVersionedSerializer({ version: 1 });
    expect(serializer.parse(v1.stringify({}))).toEqual({ b: true, c: true });
    expect(calls).toEqual([2, 3]);
  });

  it("should throw a SnapshotVersionError for newer versions", () => {
    const v2 = createVersionedSerializer({ version: 2 });
    const serializer = createVersionedSerializer({ version: 1 });
    const parse = () => serializer.parse(v2.stringify({}));
    expect(parse).toThrow(SnapshotVersionError);
    try {
      parse();
    } catch (error) {
      expect(error).toMatchObject({ version: 2, currentVersion: 1 });
    }
  });

  it("should throw a SnapshotVersionError for invalid versions", () => {
    const serializer = createVersionedSerializer({ version: 1 });
    const snapshot = JSON.stringify({ json: { version: -1, state: {} } });
    expect(() => serializer.parse(snapshot)).toThrow(SnapshotVersionError);
  });

  it("should throw when a migration is missing", () => {
    const serializer = createVersionedSerializer({
      version: 2,
      migrations: { 2: (state) => state },
    });
    expect(() => serializer.parse(JSON.stringify({}))).toThrow(
      "No migration was found from version 0 to 1",
    );
  });

  it.each([-1, 1.5, NaN])("should throw on version %s", (version) => {
    expect(() => createVersionedSerializer({ version })).toThrow(TypeError);
  });

  it("should use a custom superjson instance", () => {
    class Point {
      constructor(
        public x: number,
        public y: number,
      ) {}
    }
    const superjson = new SuperJSON();
    superjson.registerClass(Point);
    const serializer = createVersionedSerializer({ version: 0, superjson });
    const state = { point: new Point(1, 2) };
    const parsed = serializer.parse(serializer.stringify(state));
    expect(parsed.point).toBeInstanceOf(Point);
    expect(parsed).toEqual(state);
  });

  describe("with createStore", () => {
    const key = "test";

    beforeEach(() => {
      localStorage.clear();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const createTodoStore = (onStorageError = vi.fn()) =>
      createStore({
        persist: true,
        key,
        initialState: { todos: [] as string[], filter: "all" },
        serializer: createVersionedSerializer({
          version: 1,
          migrations: {
            1: (state) => ({ todos: state.items, filter: "all" }),
          },
        }),
        onStorageError,
      });

    it("should migrate the snapshot and persist the result", () => {
      localStorage.setItem(key, JSON.stringify({ items: ["a"] }));
      const store = createTodoStore();
      expect(store.get()).toEqual({ todos: ["a"], filter: "all" });
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
        json: { version: 1, state: { todos: ["a"], filter: "all" } },
      });
    });

    it("should keep the initial state and the snapshot when the version is newer", () => {
      const snapshot = createVersionedSerializer({ version: 2 }).stringify({
        todos: ["a"],
      });
      localStorage.setItem(key, snapshot);
      const onStorageError = vi.fn();
      const store = createTodoStore(onStorageError);
      expect(store.get()).toEqual({ todos: [], filter: "all" });
      expect(onStorageError).toHaveBeenCalledWith(
        expect.any(SnapshotVersionError),
      );
      expect(localStorage.getItem(key)).toBe(snapshot);
    });
  });
});
