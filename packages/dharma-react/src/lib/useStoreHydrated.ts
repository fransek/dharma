import { DerivedStore, Store } from "dharma-core";
import { useSyncExternalStore } from "react";

const getServerSnapshot = () => false;

/**
 * A hook that tells whether the persisted state of a store has been read from storage.
 * Always `false` on the server and during hydration.
 *
 * @param {Store<TState, TActions>} store - The store created with `createStore`.
 * @returns {boolean} Whether the persisted state has been read.
 *
 * @see {@link https://dharma.fransek.dev/react/usestorehydrated/}
 */
export const useStoreHydrated = <TState, TActions>(
  store: Store<TState, TActions> | DerivedStore<TState>,
): boolean =>
  useSyncExternalStore(store.subscribe, store.isHydrated, getServerSnapshot);
