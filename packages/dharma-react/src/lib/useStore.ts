import { DerivedStore, Store } from "dharma-core";
import { deeplyEquals } from "dharma-core/deeplyEquals";
import { useRef, useSyncExternalStore } from "react";

/**
 * A hook used to access a store created with `createStore` and bind it to a component.
 *
 * Renders with the initial state on the server and during hydration, so that the two always match.
 *
 * @param {Store<TState, TActions>} store - The store created with `createStore`.
 * @param {(state: TState) => TSelection} [select] - A function to select a subset of the state. Can prevent unnecessary re-renders.
 * @returns {TSelection} The selected state from the store.
 *
 * @see {@link https://dharma.fransek.dev/react/usestore/}
 */
export const useStore = <TState, TActions, TSelection = TState>(
  store: Store<TState, TActions> | DerivedStore<TState>,
  select?: (state: TState) => TSelection,
): TSelection => {
  const snapshotRef = useRef<TSelection | null>(null);

  const getSelectionOf = (state: TState) => {
    if (!select) {
      return state;
    }

    const newState = select(state);

    if (!deeplyEquals(snapshotRef.current, newState)) {
      snapshotRef.current = newState;
    }

    return snapshotRef.current;
  };

  return useSyncExternalStore(
    store.subscribe,
    () => getSelectionOf(store.get()),
    () => getSelectionOf(store.initialState),
  ) as TSelection;
};
