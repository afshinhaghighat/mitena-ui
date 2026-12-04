/** Deterministic ids that connect a Field's label, hint and error to its control. */
export function fieldIds(id: string, hint?: unknown, error?: unknown) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return { hintId, errorId, describedBy: [hintId, errorId].filter(Boolean).join(" ") || undefined };
}

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  /** Text after the label when `optional` is set. */
  optionalText?: string;
}
