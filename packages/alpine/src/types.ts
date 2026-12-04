/** The slice of the Alpine global this plugin uses. Keeps alpinejs a peer, not a type dependency. */
export interface AlpineLike {
  data(name: string, factory: (...args: any[]) => Record<string, unknown>): void;
}

/** Magics Alpine adds to `this` inside x-data components. */
export interface Magics {
  $el: HTMLElement;
  $refs: Record<string, HTMLElement | undefined>;
  $watch(property: string, callback: (value: any) => void): void;
  $dispatch(event: string, detail?: unknown): void;
  $nextTick(callback?: () => void): Promise<void>;
  $id(name: string): string;
}

export type Bindings = Record<string, unknown>;

/**
 * Alpine only applies directive keys from x-bind objects, so plain attributes
 * are turned into `:attr` bindings that return a constant.
 */
export function bindings(entries: Bindings): Bindings {
  const out: Bindings = {};
  for (const [key, value] of Object.entries(entries)) {
    const isDirective = key.startsWith(":") || key.startsWith("@") || key.startsWith("x-");
    out[isDirective ? key : `:${key}`] = isDirective ? value : () => value;
  }
  return out;
}
