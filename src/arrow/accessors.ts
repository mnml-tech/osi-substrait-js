import type { Table } from 'apache-arrow';
import { coerceToNumber, type CoerceNumberOptions } from './coerce.js';
import { getColumn, resolveColumnName } from './schema.js';

export interface ColumnAsNumbersOptions extends CoerceNumberOptions {}

/**
 * Read one cell (Arrow-native value: may be `bigint`, `Date`, etc.).
 */
export function getCell(table: Table, rowIndex: number, fieldRef: string): unknown | undefined {
  const column = getColumn(table, fieldRef);
  if (!column || rowIndex < 0 || rowIndex >= table.numRows) {
    return undefined;
  }
  return column.get(rowIndex) as unknown;
}

/**
 * Numeric cell with {@link coerceToNumber} (default non-finite → `0`).
 */
export function getCellNumber(
  table: Table,
  rowIndex: number,
  fieldRef: string,
  options?: ColumnAsNumbersOptions,
): number {
  return coerceToNumber(getCell(table, rowIndex, fieldRef), options);
}

/**
 * All values in a column as JS numbers (length = `table.numRows`).
 */
export function columnAsNumbers(
  table: Table,
  fieldRef: string,
  options?: ColumnAsNumbersOptions,
): number[] {
  const column = getColumn(table, fieldRef);
  if (!column) {
    return [];
  }
  const out: number[] = [];
  for (let i = 0; i < table.numRows; i++) {
    out.push(coerceToNumber(column.get(i), options));
  }
  return out;
}

/**
 * All values in a column as strings (null cells → `null`).
 */
export function columnAsStrings(table: Table, fieldRef: string): (string | null)[] {
  const column = getColumn(table, fieldRef);
  if (!column) {
    return [];
  }
  const out: (string | null)[] = [];
  for (let i = 0; i < table.numRows; i++) {
    const v = column.get(i);
    if (v === null || v === undefined) {
      out.push(null);
    } else {
      out.push(String(v));
    }
  }
  return out;
}

/** Whether `fieldRef` resolves on this table. */
export function hasColumn(table: Table, fieldRef: string): boolean {
  return resolveColumnName(table, fieldRef) !== undefined;
}
