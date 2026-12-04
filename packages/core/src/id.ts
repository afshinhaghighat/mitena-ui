/**
 * Deterministic ID generator. Create one per render root (or request on the
 * server) so server and client markup agree; React adapters use `useId`.
 */
export function createIdGenerator(prefix = "ms") {
  let counter = 0;
  return (part = "id") => `${prefix}-${part}-${++counter}`;
}
