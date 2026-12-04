import { useId as vueUseId } from "vue";

let counter = 0;
/** Stable ids that match between server and client rendering (Vue 3.5+), with a fallback. */
export function useId(prefix = "ms"): string {
  const id = typeof vueUseId === "function" ? vueUseId() : undefined;
  return id ? `${prefix}-${id.replace(/[^\w-]/g, "")}` : `${prefix}-v${++counter}`;
}
