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
  /**
   * Returns whether the persisted state has been read from storage. Also true if the read failed,
   * and for stores that aren't persisted. Subscribers are notified when it changes.
   */
  isHydrated: () => boolean;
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
  /** The state derived from the initial state of the original store. */
  readonly initialState: TState;
  /** Returns whether the persisted state of the original store has been read from storage. */
  isHydrated: () => boolean;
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
  /**
   * Converts a stored string back to the state.
   *
   * May instead return a function that receives the current state and returns the loaded state,
   * e.g. to keep values that aren't stored. It is applied like an updater passed to `set`.
   */
  parse: (value: string) => TState | ((state: TState) => TState);
};
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Options for persisting the state of a store. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type PersistOptions<TState = any> = {
  /** The unique key used to identify this store in storage. */
  key: string;
  /** The storage to use for persisting the state. Defaults to local storage if available. */
  storage?: StorageAPI;
  /** The serializer to use for storing the state. Must produce the state of the store. Defaults to JSON. */
  serializer?: Serializer<NoInfer<TState>>;
  /**
   * When to initially synchronize the store's state with the storage. Defaults to "load".
   *
   * Set to "attach" when using SSR to avoid hydration errors.
   */
  syncWithStorageOn?: "load" | "attach";
  /** Invoked when a storage error occurs. */
  onStorageError?: (error: unknown) => void;
};

export type StoreConfig<TState, TActions> = BaseConfig<TState, TActions> & {
  /** Persists the state of the store in storage. Not persisted if omitted or false. */
  persist?: PersistOptions<TState> | false;
};

/** @deprecated Use `StateContext` instead. */
export type StoreEventContext<TState> = StateContext<TState>;
/** @deprecated Use `StateContext` instead. */
export type ActionContext<TState> = StateContext<TState>;
