import { act, renderHook } from "@testing-library/react";
import { createStore } from "dharma-core";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { createStoreContext } from "./createStoreContext";
import { useStoreContext } from "./useStoreContext";

describe("useStoreContext", () => {
  const create = (initialCount: number) =>
    createStore({
      initialState: { count: initialCount },
      actions: ({ set }) => ({
        increment: () => set((state) => ({ count: state.count + 1 })),
        decrement: () => set((state) => ({ count: state.count - 1 })),
      }),
    });

  const StoreContext = createStoreContext<typeof create>();

  const renderUseStoreContext = <T,>(
    select?: (state: { count: number }) => T,
  ) =>
    renderHook(() => useStoreContext(StoreContext, select), {
      wrapper: ({ children }) => {
        const store = useRef(create(0)).current;
        return (
          <StoreContext.Provider value={store}>
            {children}
          </StoreContext.Provider>
        );
      },
    });

  it("should throw an error if the store context is not found", () => {
    expect(() => renderHook(() => useStoreContext(StoreContext))).toThrowError(
      "[dharma-react] Store context not found. Make sure you are using the store context within a provider.",
    );
  });

  it("should return the initial state and actions", () => {
    const { result } = renderUseStoreContext();
    expect(result.current).toStrictEqual({
      state: { count: 0 },
      actions: {
        increment: expect.any(Function),
        decrement: expect.any(Function),
      },
      get: expect.any(Function),
      reset: expect.any(Function),
      set: expect.any(Function),
      subscribe: expect.any(Function),
      isHydrated: expect.any(Function),
      initialState: {
        count: 0,
      },
    });
  });

  it("should return the selected state", () => {
    const { result } = renderUseStoreContext((state) => state.count);
    expect(result.current.state).toStrictEqual(0);

    act(() => {
      result.current.actions.increment();
    });

    expect(result.current.state).toStrictEqual(1);
  });

  it("should return a stable reference while the state is unchanged", () => {
    const { result, rerender } = renderUseStoreContext();
    const initialResult = result.current;
    rerender();
    expect(result.current).toBe(initialResult);
    act(() => result.current.actions.increment());
    expect(result.current).not.toBe(initialResult);
  });
});
