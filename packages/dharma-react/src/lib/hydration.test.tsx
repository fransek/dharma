import { act } from "@testing-library/react";
import { createStore, derive, DerivedStore, Store } from "dharma-core";
import { ReactNode } from "react";
import { hydrateRoot, Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useStore } from "./useStore";
import { useStoreHydrated } from "./useStoreHydrated";

const key = "count";

const createPersistedStore = () =>
  createStore({
    initialState: { count: 0 },
    persist: { key, syncWithStorageOn: "attach" },
  });

describe("hydration", () => {
  let root: Root | undefined;

  /** Hydrates the server's markup and returns the element and any mismatches. */
  const hydrate = (html: string, node: ReactNode) => {
    const container = document.createElement("div");
    container.innerHTML = html;
    const onRecoverableError = vi.fn();
    act(() => {
      root = hydrateRoot(container, node, { onRecoverableError });
    });
    return { container, onRecoverableError };
  };

  beforeEach(() => {
    localStorage.setItem(key, JSON.stringify({ count: 1 }));
  });

  afterEach(() => {
    act(() => root?.unmount());
    root = undefined;
    localStorage.clear();
  });

  const Count = ({ store }: { store: Store<{ count: number }, undefined> }) => {
    const { count } = useStore(store);
    const selected = useStore(store, (state) => [state.count]);
    const hydrated = useStoreHydrated(store);
    return <p>{`${count} ${selected[0]} ${hydrated}`}</p>;
  };

  it("should render the initial state on the server", () => {
    const store = createPersistedStore();
    store.set({ count: 5 });
    expect(renderToString(<Count store={store} />)).toBe("<p>0 0 false</p>");
  });

  it("should apply the persisted state after hydration", () => {
    const html = renderToString(<Count store={createPersistedStore()} />);
    const { container, onRecoverableError } = hydrate(
      html,
      <Count store={createPersistedStore()} />,
    );
    expect(container.innerHTML).toBe("<p>1 1 true</p>");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("should not mismatch when the store was read before the component hydrates", () => {
    const html = renderToString(<Count store={createPersistedStore()} />);
    const store = createPersistedStore();
    const unsubscribe = store.subscribe(() => {});
    expect(store.get()).toEqual({ count: 1 });
    const { container, onRecoverableError } = hydrate(
      html,
      <Count store={store} />,
    );
    expect(container.innerHTML).toBe("<p>1 1 true</p>");
    expect(onRecoverableError).not.toHaveBeenCalled();
    unsubscribe();
  });

  it("should support derived stores", () => {
    const Derived = ({ store }: { store: DerivedStore<number[]> }) => (
      <p>{`${useStore(store)[0]} ${useStoreHydrated(store)}`}</p>
    );
    const store = derive(createPersistedStore(), ({ count }) => [count * 2]);
    const html = renderToString(<Derived store={store} />);
    expect(html).toBe("<p>0 false</p>");
    const { container, onRecoverableError } = hydrate(
      html,
      <Derived store={store} />,
    );
    expect(container.innerHTML).toBe("<p>2 true</p>");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});
