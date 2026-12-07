import { createStore } from "dharma-core";
import { SuperJSON } from "superjson";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from "vitest";
import { createVersionedSerializer } from "./createVersionedSerializer";
import { SnapshotVersionError } from "./SnapshotVersionError";

describe("createVersionedSerializer", () => {
  it("should round trip values that JSON can't represent", () => {
    const serializer = createVersionedSerializer();
    const state = {
      date: new Date("2026-01-01"),
      map: new Map([["a", 1]]),
      set: new Set([1, 2]),
      big: BigInt(1),
    };
    expect(serializer.parse(serializer.stringify(state))).toEqual(state);
  });

  it("should store the version beside the superjson output", () => {
    const serializer = createVersionedSerializer()
      .migrate((state) => state)
      .migrate((state) => state);
    const date = new Date("2026-01-01");
    expect(JSON.parse(serializer.stringify({ count: 1, date }))).toEqual({
      json: { count: 1, date: date.toISOString() },
      meta: { values: { date: ["Date"] }, v: 1 },
      version: 3,
    });
  });

  it("should start at version 1 and add one for each migration", () => {
    const v1 = createVersionedSerializer();
    const v2 = v1.migrate((state) => state);
    const v3 = v2.migrate((state) => state);
    expect([v1.version, v2.version, v3.version]).toEqual([1, 2, 3]);
  });

  it("should not change the serializer it migrates from", () => {
    const v1 = createVersionedSerializer<{ count: number }>();
    v1.migrate((state) => ({ total: state.count }));
    expect(v1.version).toBe(1);
    expect(v1.parse(v1.stringify({ count: 1 }))).toEqual({ count: 1 });
  });

  it("should load snapshots of the current version as is", () => {
    const migrate = vi.fn();
    const serializer = createVersionedSerializer().migrate(migrate);
    const snapshot = serializer.stringify({ count: 1 });
    expect(serializer.parse(snapshot)).toEqual({ count: 1 });
    expect(migrate).not.toHaveBeenCalled();
  });

  it("should treat JSON snapshots as version 1", () => {
    const serializer = createVersionedSerializer<{ count: number }>().migrate(
      (state) => ({ total: state.count }),
    );
    expect(serializer.parse(JSON.stringify({ count: 1 }))).toEqual({
      total: 1,
    });
  });

  it("should treat JSON snapshots that aren't objects as version 1", () => {
    const serializer = createVersionedSerializer<number[]>().migrate(
      (state) => ({ items: state }),
    );
    expect(serializer.parse(JSON.stringify([1, 2]))).toEqual({
      items: [1, 2],
    });
  });

  it("should treat unversioned superjson snapshots as version 1", () => {
    const serializer = createVersionedSerializer<{ date: Date }>().migrate(
      (state) => ({ ...state, migrated: true }),
    );
    const date = new Date("2026-01-01");
    expect(serializer.parse(SuperJSON.stringify({ date }))).toEqual({
      date,
      migrated: true,
    });
  });

  it("should run the migrations after the snapshot's version in order", () => {
    const calls: number[] = [];
    const v2 = createVersionedSerializer<object>().migrate(
      (state) => (calls.push(2), { ...state, a: true }),
    );
    const v4 = v2
      .migrate((state) => (calls.push(3), { ...state, b: true }))
      .migrate((state) => (calls.push(4), { ...state, c: true }));
    expect(v4.parse(v2.stringify({ a: true }))).toEqual({
      a: true,
      b: true,
      c: true,
    });
    expect(calls).toEqual([3, 4]);
  });

  it("should throw a SnapshotVersionError for newer versions", () => {
    const v1 = createVersionedSerializer();
    const v3 = v1.migrate((state) => state).migrate((state) => state);
    const parse = () => v1.parse(v3.stringify({}));
    expect(parse).toThrow(SnapshotVersionError);
    expect(parse).toThrow(
      expect.objectContaining({ version: 3, currentVersion: 1 }),
    );
  });

  it.each([0, -1, 1.5, "2"])(
    "should throw a SnapshotVersionError for version %s",
    (version) => {
      const serializer = createVersionedSerializer().migrate((s) => s);
      const snapshot = JSON.stringify({ json: {}, version });
      expect(() => serializer.parse(snapshot)).toThrow(SnapshotVersionError);
    },
  );

  it("should use a custom superjson instance", () => {
    class Point {
      constructor(
        public x: number,
        public y: number,
      ) {}
    }
    const superjson = new SuperJSON();
    superjson.registerClass(Point);
    const serializer = createVersionedSerializer<{ point: Point }>({
      superjson,
    });
    const state = { point: new Point(1, 2) };
    const parsed = serializer.parse(serializer.stringify(state));
    expect(parsed.point).toBeInstanceOf(Point);
    expect(parsed).toEqual(state);
  });

  it("should infer the state of each version", () => {
    const serializer = createVersionedSerializer<{ items: string[] }>()
      .migrate((state) => {
        expectTypeOf(state).toEqualTypeOf<{ items: string[] }>();
        return { todos: state.items };
      })
      .migrate((state) => {
        expectTypeOf(state).toEqualTypeOf<{ todos: string[] }>();
        return { ...state, filter: "all" };
      });
    expectTypeOf(serializer.parse).returns.toEqualTypeOf<{
      todos: string[];
      filter: string;
    }>();
    // Without a type argument, version 1 is unknown
    createVersionedSerializer().migrate((state) => {
      expectTypeOf(state).toBeUnknown();
    });
  });

  describe("with createStore", () => {
    const key = "test";
    const initialState = { todos: [] as string[], filter: "all" };

    const serializer = createVersionedSerializer<{
      items: string[];
    }>().migrate((state) => ({ todos: state.items, filter: "all" }));

    beforeEach(() => {
      localStorage.clear();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    const createTodoStore = (onStorageError = vi.fn()) =>
      createStore({
        persist: {
          key,
          serializer,
          onStorageError,
        },
        initialState,
      });

    it("should check the serializer against the state type", () => {
      // @ts-expect-error The serializer is missing the filter
      createStore({
        persist: {
          key,
          serializer: serializer.migrate(({ todos }) => ({ todos })),
        },
        initialState,
      });
      // superjson is still accepted as an untyped serializer
      createStore({ initialState, persist: { key, serializer: SuperJSON } });
    });

    it("should only store the value returned by write", () => {
      localStorage.setItem(key, JSON.stringify({ items: ["a"] }));
      const store = createStore({
        persist: {
          key,
          write: ({ todos, filter }) => ({ todos, filter }),
          serializer,
        },
        initialState: { ...initialState, loading: true },
      });
      expect(store.get()).toEqual({
        todos: ["a"],
        filter: "all",
        loading: true,
      });
      store.set({ loading: false });
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
        json: { todos: ["a"], filter: "all" },
        version: 2,
      });
    });

    it("should migrate the snapshot and persist the result", () => {
      localStorage.setItem(key, JSON.stringify({ items: ["a"] }));
      const store = createTodoStore();
      expect(store.get()).toEqual({ todos: ["a"], filter: "all" });
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
        json: { todos: ["a"], filter: "all" },
        version: 2,
      });
    });

    it("should keep the initial state and the snapshot when the version is newer", () => {
      const snapshot = serializer
        .migrate((state) => state)
        .stringify(initialState);
      localStorage.setItem(key, snapshot);
      const onStorageError = vi.fn();
      const store = createTodoStore(onStorageError);
      expect(store.get()).toEqual(initialState);
      expect(onStorageError).toHaveBeenCalledWith(
        expect.any(SnapshotVersionError),
      );
      expect(localStorage.getItem(key)).toBe(snapshot);
    });
  });
});
