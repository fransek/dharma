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

  it("should load and migrate a snapshot", () => {
    const serializer = createVersionedSerializer<{ items: string[] }>().migrate(
      ({ items }) => ({ todos: items }),
    );
    expect(serializer.load(JSON.stringify({ items: ["a"] }))).toEqual({
      todos: ["a"],
    });
  });

  describe("transform", () => {
    interface TodoState {
      todos: string[];
      filter: "all" | "done";
      loading: boolean;
    }

    interface TodoStoredV1 {
      items: string[];
    }

    interface TodoStoredV2 {
      todos: string[];
      filter: "all" | "done";
    }

    const state: TodoState = { todos: ["a"], filter: "done", loading: true };

    const todoSerializer = createVersionedSerializer<TodoStoredV1>()
      .migrate(({ items }): TodoStoredV2 => ({ todos: items, filter: "all" }))
      .transform<TodoState>({
        write: ({ todos, filter }) => ({ todos, filter }),
      });

    it("should only store the value returned by write", () => {
      expect(JSON.parse(todoSerializer.stringify(state))).toEqual({
        json: { todos: ["a"], filter: "done" },
        version: 2,
      });
    });

    it("should merge the stored value into the state by default", () => {
      const snapshot = todoSerializer.stringify(state);
      const initialState: TodoState = {
        todos: [],
        filter: "all",
        loading: false,
      };
      expect(todoSerializer.load(snapshot, initialState)).toEqual({
        todos: ["a"],
        filter: "done",
        loading: false,
      });
    });

    it("should migrate older snapshots before reading them", () => {
      const snapshot = JSON.stringify({ items: ["b"] });
      expect(todoSerializer.version).toBe(2);
      expect(todoSerializer.load(snapshot, state)).toEqual({
        todos: ["b"],
        filter: "all",
        loading: true,
      });
    });

    it("should return an updater from parse", () => {
      const updater = todoSerializer.parse(todoSerializer.stringify(state));
      expect(updater).toBeTypeOf("function");
    });

    it("should merge the partial state returned by read", () => {
      interface SettingsState {
        count: number;
        settings: { theme: "light" | "dark"; draft: string };
      }
      const serializer = createVersionedSerializer<
        SettingsState["settings"]["theme"]
      >().transform<SettingsState>({
        write: (state) => state.settings.theme,
        read: (theme, state) => ({ settings: { ...state.settings, theme } }),
      });
      const initialState: SettingsState = {
        count: 1,
        settings: { theme: "light", draft: "hello" },
      };
      expect(serializer.load(JSON.stringify("dark"), initialState)).toEqual({
        count: 1,
        settings: { theme: "dark", draft: "hello" },
      });
    });

    it("should store values in any shape", () => {
      const serializer = createVersionedSerializer<
        [number, string]
      >().transform<{ count: number; theme: string; loading: boolean }>({
        write: ({ count, theme }) => [count, theme],
        read: ([count, theme]) => ({ count, theme }),
      });
      const snapshot = serializer.stringify({
        count: 5,
        theme: "dark",
        loading: true,
      });
      expect(JSON.parse(snapshot).json).toEqual([5, "dark"]);
      expect(
        serializer.load(snapshot, { count: 0, theme: "light", loading: false }),
      ).toEqual({ count: 5, theme: "dark", loading: false });
    });

    it("should check the transform against the stored value", () => {
      const v2 = createVersionedSerializer<TodoStoredV1>().migrate(
        ({ items }): TodoStoredV2 => ({ todos: items, filter: "all" }),
      );

      v2.transform<TodoState>({
        write: ({ todos, filter }) => ({ todos, filter }),
        read: (stored) => {
          expectTypeOf(stored).toEqualTypeOf<TodoStoredV2>();
          return stored;
        },
      });
      v2.transform<TodoState>({
        // @ts-expect-error write must return the latest version
        write: ({ todos }) => ({ todos }),
      });
      v2.transform<{ list: string[] }>({
        write: ({ list }) => ({ todos: list, filter: "all" }),
        read: ({ todos }) => ({ list: todos }),
      });
      // @ts-expect-error read is required when the stored value isn't part of the state
      v2.transform<{ list: string[] }>({
        write: ({ list }) => ({ todos: list, filter: "all" }),
      });
      v2.transform<TodoState>({
        write: ({ todos, filter }) => ({ todos, filter }),
        // @ts-expect-error read must return values of the state's types
        read: () => ({ loading: "no" }),
      });
      expect(
        // @ts-expect-error There are no migrations after a transform
        todoSerializer.migrate,
      ).toBeUndefined();
    });

    describe("with createStore", () => {
      const key = "test";
      const initialState: TodoState = {
        todos: [],
        filter: "all",
        loading: false,
      };

      beforeEach(() => {
        localStorage.clear();
      });

      afterEach(() => {
        vi.restoreAllMocks();
      });

      it("should check the serializer against the state type", () => {
        createStore({
          persist: {
            key,
            serializer: todoSerializer,
          },
          initialState,
        });
        createStore({
          persist: {
            key,
            // @ts-expect-error The serializer is for a different state
            serializer: todoSerializer,
          },
          initialState: { todos: [] as string[] },
        });
      });

      it("should load a snapshot and keep the values that aren't stored", () => {
        localStorage.setItem(key, JSON.stringify({ items: ["a"] }));
        const store = createStore({
          persist: {
            key,
            serializer: todoSerializer,
          },
          initialState: { ...initialState, loading: true },
        });
        expect(store.get()).toEqual({
          todos: ["a"],
          filter: "all",
          loading: true,
        });
      });

      it("should not write when only values that aren't stored change", () => {
        const store = createStore({
          persist: {
            key,
            serializer: todoSerializer,
          },
          initialState,
        });
        const setItem = vi.spyOn(Storage.prototype, "setItem");
        store.set({ todos: ["a"] });
        expect(setItem).toHaveBeenCalledTimes(1);
        store.set({ loading: true });
        expect(setItem).toHaveBeenCalledTimes(1);
      });

      it("should keep the values that aren't stored when syncing", () => {
        const store = createStore({
          persist: {
            key,
            serializer: todoSerializer,
          },
          initialState,
        });
        store.subscribe(vi.fn());
        store.set({ loading: true });
        localStorage.setItem(
          key,
          todoSerializer.stringify({ ...initialState, todos: ["b"] }),
        );
        window.dispatchEvent(new Event("focus"));
        expect(store.get()).toEqual({
          todos: ["b"],
          filter: "all",
          loading: true,
        });
      });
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
      createStore({
        persist: {
          key,
          // @ts-expect-error The serializer is missing the filter
          serializer: serializer.migrate(({ todos }) => ({ todos })),
        },
        initialState,
      });
      // superjson is still accepted as an untyped serializer
      createStore({ initialState, persist: { key, serializer: SuperJSON } });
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
