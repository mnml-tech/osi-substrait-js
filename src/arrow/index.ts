/**
 * Apache Arrow helpers for semantic query results.
 *
 * Prefer {@link parseArrowTable} and column accessors; use {@link tableToJsonRows} only at UI boundaries.
 *
 * @packageDocumentation
 */

export { parseArrowTable } from './ipc.js';

export { fieldRefTail, columnNames, resolveColumnName, getColumn } from './schema.js';

export {
  getCell,
  getCellNumber,
  columnAsNumbers,
  columnAsStrings,
  hasColumn,
  type ColumnAsNumbersOptions,
} from './accessors.js';

export { coerceToNumber, type CoerceNumberOptions } from './coerce.js';

export {
  toJsonSafeValue,
  tableToJsonRows,
  createArrowAwareJsonReplacer,
  type JsonSafePrimitive,
  type JsonSafeValue,
  type JsonSafeRow,
  type Int64JsonMode,
  type ToJsonSafeOptions,
} from './json.js';

export { pivotWide, type WideRow, type PivotWideOptions } from './pivot.js';

export type { Table, Vector } from 'apache-arrow';
