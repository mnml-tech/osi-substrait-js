/** Shared numeric coercion for Arrow cell values (charts, pivots). */

export interface CoerceNumberOptions {
  /** Value when cell is null/undefined/non-numeric. Default `0`. */
  nullAs?: number;
}

export function coerceToNumber(value: unknown, options?: CoerceNumberOptions): number {
  const nullAs = options?.nullAs ?? 0;
  if (value === null || value === undefined) {
    return nullAs;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : nullAs;
  }
  if (typeof value === 'bigint') {
    if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < BigInt(Number.MIN_SAFE_INTEGER)) {
      return nullAs;
    }
    return Number(value);
  }
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  if (typeof value === 'string') {
    const n = Number(value);
    return Number.isFinite(n) ? n : nullAs;
  }
  return nullAs;
}
