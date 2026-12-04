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

  it("should store the version with the state", () => {
    const serializer = createVersionedSerializer()
      .migrate((state) => state)
      .migrate((state) => state);
    expect(JSON.parse(serializer.stringify({ count: 1 }))).toEqual({
      json: { version: 2, state: { count: 1 } },
    });
  });

  it("should set the version to the number of migrations", () => {
    const v0 = createVersionedSerializer();
    const v1 = v0.migrate((state) => state);
    const v2 = v1.migrate((state) => state);
    expect([v0.version, v1.version, v2.version]).toEqual([0, 1, 2]);
  });

  it("should not change the serializer it migrates from", () => {
    const v0 = createVersionedSerializer<{ count: number }>();
    v0.migrate((state) => ({ total: state.count }));
    expect(v0.version).toBe(0);
    expect(v0.parse(v0.stringify({ count: 1 }))).toEqual({ count: 1 });
  });

  it("should load snapshots of the current version as is", () => {
    const migrate = vi.fn();
    const serializer = createVersionedSerializer().migrate(migrate);
    const snapshot = serializer.stringify({ count: 1 });
    expect(serializer.parse(snapshot)).toEqual({ count: 1 });
    expect(migrate).not.toHaveBeenCalled();
  });

  it("should treat JSON snapshots as version 0", () => {
    const serializer = createVersionedSerializer<{ count: number }>().migrate(
      (state) => ({ total: state.count }),
    );
    expect(serializer.parse(JSON.stringify({ count: 1 }))).toEqual({
      total: 1,
    });
  });

  it("should treat JSON snapshots that aren't objects as version 0", () => {
    const serializer = createVersionedSerializer<number[]>().migrate(
      (state) => ({ items: state }),
    );
    expect(serializer.parse(JSON.stringify([1, 2]))).toEqual({
      items: [1, 2],
    });
  });

  it("should treat unversioned superjson snapshots as version 0", () => {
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
    const v1 = createVersionedSerializer<object>().migrate(
      (state) => (calls.push(1), { ...state, a: true }),
    );
    const v3 = v1
      .migrate((state) => (calls.push(2), { ...state, b: true }))
      .migrate((state) => (calls.push(3), { ...state, c: true }));
    expect(v3.parse(v1.stringify({ a: true }))).toEqual({
      a: true,
      b: true,
      c: true,
    });
    expect(calls).toEqual([2, 3]);
  });

  it("should throw a SnapshotVersionError for newer versions", () => {
    const v1 = createVersionedSerializer();
    const v2 = v1.migrate((state) => state).migrate((state) => state);
    const parse = () => v1.parse(v2.stringify({}));
    expect(parse).toThrow(SnapshotVersionError);
    expect(parse).toThrow(
      expect.objectContaining({ version: 2, currentVersion: 0 }),
    );
  });

  it.each([-1, 1.5])(
    "should throw a SnapshotVersionError for version %s",
    (version) => {
      const serializer = createVersionedSerializer().migrate((s) => s);
      const snapshot = JSON.stringify({ json: { version, state: {} } });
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
    // Without a type argument, version 0 is unknown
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
        persist: true,
        key,
        initialState,
        serializer,
        onStorageError,
      });

    it("should check the serializer against the state type", () => {
      // @ts-expect-error The serializer is missing the filter
      createStore({
        persist: true,
        key,
        initialState,
        serializer: serializer.migrate(({ todos }) => ({ todos })),
      });
      // superjson is still accepted as an untyped serializer
      createStore({ persist: true, key, initialState, serializer: SuperJSON });
    });

    it("should only store the persisted part with partialize", () => {
      localStorage.setItem(key, JSON.stringify({ items: ["a"] }));
      const store = createStore({
        persist: true,
        key,
        initialState: { ...initialState, loading: true },
        partialize: ({ todos, filter }) => ({ todos, filter }),
        serializer,
      });
      expect(store.get()).toEqual({
        todos: ["a"],
        filter: "all",
        loading: true,
      });
      store.set({ loading: false });
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual({
        json: { version: 1, state: { todos: ["a"], filter: "all" } },
      });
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
