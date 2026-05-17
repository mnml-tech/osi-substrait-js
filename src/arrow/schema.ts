import type { Table } from 'apache-arrow';
import type { Vector } from 'apache-arrow';

/** `dataset.field` → `field`. */
export function fieldRefTail(fieldRef: string): string {
  const i = fieldRef.lastIndexOf('.');
  return i >= 0 ? fieldRef.slice(i + 1) : fieldRef;
}

/** Column names in schema order. */
export function columnNames(table: Table): string[] {
  return table.schema.fields.map((f) => f.name);
}

/**
 * Resolve a semantic field reference to a physical column name on `table`.
 *
 * 1. Exact match (`year_mm`)
 * 2. Unique tail match (`people_daily.year` → `year`)
 * 3. `undefined` if missing or ambiguous
 */
export function resolveColumnName(table: Table, fieldRef: string): string | undefined {
  const names = columnNames(table);
  if (names.includes(fieldRef)) {
    return fieldRef;
  }
  const tail = fieldRefTail(fieldRef);
  const matches = names.filter((n) => n === tail);
  if (matches.length === 1) {
    return matches[0]!;
  }
  return undefined;
}

/** Child vector for `fieldRef`, or `undefined` if not resolved. */
export function getColumn(table: Table, fieldRef: string): Vector | null {
  const name = resolveColumnName(table, fieldRef);
  if (!name) {
    return null;
  }
  return table.getChild(name);
}
