export type Listener<TState> = (state: TState) => void;

export type SetState<TState> = (stateModifier: StateModifier<TState>) => TState;

export type Store<TState, TActions> = {
  /** Returns the current state of the store. */
  get: () => TState;
  /** Actions that can modify the state of the store. */
  actions: TActions;
  /** Subscribes to changes in the state of the store. Returns an unsubscribe function. */
  subscribe: (listener: Listener<TState>) => () => void;
  /** Sets the state of the store. */
  set: SetState<TState>;
  /** Resets the state of the store to its initial value. */
  reset: () => TState;
  /** The initial state of the store. */
  initialState: TState;
};

export type DerivedStore<TState> = {
  /** Returns the current state of the store. */
  get: () => TState;
  /** Subscribes to changes in the state of the store. Returns an unsubscribe function. */
  subscribe: (listener: Listener<TState>) => () => void;
  /** Start listening to changes in the original store. Called automatically on the first subscription. */
  mount: () => () => void;
  /** Stop listening to changes in the original store. Called automatically when there are no more subscribers. */
  unmount: () => void;
};

export type Effect = {
  /** Start listening to changes in the original store. */
  mount: () => () => void;
  /** Stop listening to changes in the original store. */
  unmount: () => void;
};

export type StoreEventListener<TState> = (
  context: StateContext<TState>,
) => void;

export type StateModifier<TState> =
  | Partial<TState>
  | ((state: TState) => Partial<TState>);

export type StateContext<TState> = Readonly<{
  /** Returns the current state of the store. */
  get: () => TState;
  /** Sets the state of the store. */
  set: SetState<TState>;
  /** Resets the state of the store to its initial value. */
  reset: () => TState;
  /** The initial state of the store. */
  initialState: TState;
}>;

export type StoreActions<TState, TActions> = (
  context: StateContext<TState>,
) => TActions;

export type BaseConfig<TState, TActions> = {
  /** The initial state of the store. */
  initialState: TState;
  /** A function that defines actions that can modify the state. */
  actions?: StoreActions<TState, TActions>;
  /** Invoked when the store is created. */
  onLoad?: StoreEventListener<TState>;
  /** Invoked when the store is subscribed to. */
  onAttach?: StoreEventListener<TState>;
  /** Invoked when the store is unsubscribed from. */
  onDetach?: StoreEventListener<TState>;
  /** Invoked whenever the state changes. */
  onChange?: StoreEventListener<TState>;
};

export type MaybePromise<T> = T | PromiseLike<T>;

export type StorageAPI = {
  getItem: (key: string) => MaybePromise<string | null>;
  setItem: (key: string, value: string) => MaybePromise<void>;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
/** Converts the state to and from a string for storage. Defaults to any state, like `JSON`. */
export type Serializer<TState = any> = {
  // Method syntax keeps serializers that accept a wider value, like `JSON`, assignable
  stringify(value: TState): string;
  parse: (value: string) => TState;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export type NoPersistConfig = {
  /** Whether to persist the state of the store. */
  persist?: false;
};

type PersistBaseConfig = {
  /** Whether to persist the state of the store. */
  persist: true;
  /** The unique key used to identify this store in storage. Required if `persist` is true. */
  key: string;
  /** The storage to use for persisting the state. Defaults to local storage if available. */
  storage?: StorageAPI;
  /**
   * When to initially synchronize the store's state with the storage. Defaults to "load".
   *
   * Set to "attach" when using SSR to avoid hydration errors.
   */
  syncWithStorageOn?: "load" | "attach";
  /** Invoked when a storage error occurs. */
  onStorageError?: (error: unknown) => void;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PersistConfig<TState = any> = PersistBaseConfig & {
  /** Selects the part of the state to persist. Defaults to the whole state. */
  partialize?: undefined;
  /** The serializer to use for storing the state. Must produce the state of the store. Defaults to JSON. */
  serializer?: Serializer<NoInfer<TState>>;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
export type PartialPersistConfig<
  TState = any,
  TPersisted = any,
> = PersistBaseConfig & {
  /**
   * Selects the part of the state to persist. Defaults to the whole state.
   *
   * When loaded, the persisted part is merged into the state, so values that aren't persisted keep their current values.
   */
  partialize: (state: TState) => TPersisted;
  /** The serializer to use for storing the persisted part of the state. Defaults to JSON. */
  serializer?: Serializer<NoInfer<TPersisted>>;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

export type StoreConfig<TState, TActions> = BaseConfig<TState, TActions> &
  (PersistConfig<TState> | NoPersistConfig);

export type PartialPersistStoreConfig<TState, TActions, TPersisted> =
  BaseConfig<TState, TActions> & PartialPersistConfig<TState, TPersisted>;

/** @deprecated Use `StateContext` instead. */
export type StoreEventContext<TState> = StateContext<TState>;
/** @deprecated Use `StateContext` instead. */
export type ActionContext<TState> = StateContext<TState>;
