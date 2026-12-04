/**
 * Framework-neutral controllable state. Adapters wrap this so controlled and
 * uncontrolled modes behave the same everywhere: when `value` is provided the
 * owner controls it and `set` only notifies.
 */
export interface Controllable<T> {
  get(): T;
  set(next: T): void;
  /** Sync a new controlled value from the owner. */
  sync(value: T | undefined): void;
}

export function createControllable<T>(options: {
  value?: T | undefined;
  defaultValue: T;
  onChange?: ((value: T) => void) | undefined;
}): Controllable<T> {
  const controlled = options.value !== undefined;
  let current = controlled ? (options.value as T) : options.defaultValue;
  return {
    get: () => current,
    set(next) {
      if (Object.is(next, current)) return;
      if (!controlled) current = next;
      options.onChange?.(next);
    },
    sync(value) {
      if (controlled && value !== undefined) current = value;
    },
  };
}

export interface Disclosure {
  readonly open: boolean;
  show(): void;
  hide(): void;
  toggle(): void;
}

/** Open/close state shared by dialog, drawer, popover, menu and accordion. */
export function createDisclosure(options: { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void } = {}): Disclosure & Controllable<boolean> {
  const state = createControllable({ value: options.open, defaultValue: options.defaultOpen ?? false, onChange: options.onOpenChange });
  return {
    ...state,
    get open() {
      return state.get();
    },
    show: () => state.set(true),
    hide: () => state.set(false),
    toggle: () => state.set(!state.get()),
  };
}
