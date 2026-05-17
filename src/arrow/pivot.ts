import type { Table } from 'apache-arrow';
import { getCell, getCellNumber } from './accessors.js';
import { resolveColumnName } from './schema.js';

export type WideRow = Record<string, string | number | null>;

export interface PivotWideOptions {
  /** Field refs forming the row key (e.g. `people_daily.year_mm`). */
  rowKeys: string[];
  /** Dimension column spread into dynamic property names (e.g. employment type). */
  pivotKey: string;
  /** Metric columns to pivot (e.g. `starters`, `turnover`). */
  valueKeys: string[];
  /**
   * Output property name for a pivot value + metric. Default: `` `${pivotValue}__${valueKey}` ``.
   */
  columnName?: (pivotValue: string, valueKey: string) => string;
  /** Adjust metric before merge (e.g. negate turnover for diverging stacks). */
  valueTransform?: (valueKey: string, value: number, pivotValue: string) => number;
  /** Fill missing pivot columns. Default `0`. */
  fill?: number;
}

function cellToRowValue(value: unknown): string | number | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'bigint') {
    if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < BigInt(Number.MIN_SAFE_INTEGER)) {
      return value.toString();
    }
    return Number(value);
  }
  return String(value);
}

function rowKeyString(table: Table, rowIndex: number, rowKeys: string[]): string | null {
  const parts: string[] = [];
  for (const ref of rowKeys) {
    if (!resolveColumnName(table, ref)) {
      return null;
    }
    const v = getCell(table, rowIndex, ref);
    if (v === null || v === undefined) {
      return null;
    }
    parts.push(String(v));
  }
  return parts.join('\0');
}

/**
 * Pivot long semantic query results to wide rows (one object per distinct `rowKeys` tuple).
 */
export function pivotWide(table: Table, options: PivotWideOptions): WideRow[] {
  const {
    rowKeys,
    pivotKey,
    valueKeys,
    columnName = (pivotValue, valueKey) => `${pivotValue}__${valueKey}`,
    valueTransform = (_vk, v) => v,
    fill = 0,
  } = options;

  if (table.numRows === 0 || rowKeys.length === 0 || valueKeys.length === 0) {
    return [];
  }
  if (!resolveColumnName(table, pivotKey)) {
    return [];
  }

  const byRowKey = new Map<string, WideRow>();
  const allPivotCols = new Set<string>();

  for (let i = 0; i < table.numRows; i++) {
    const rk = rowKeyString(table, i, rowKeys);
    if (rk === null) {
      continue;
    }

    const pivotRaw = getCell(table, i, pivotKey);
    const pivotValue =
      pivotRaw !== null && pivotRaw !== undefined && String(pivotRaw).trim() !== ''
        ? String(pivotRaw).trim()
        : 'Unknown';

    let row = byRowKey.get(rk);
    if (!row) {
      row = {};
      for (const ref of rowKeys) {
        const name = resolveColumnName(table, ref)!;
        row[name] = cellToRowValue(getCell(table, i, ref));
      }
      byRowKey.set(rk, row);
    }

    for (const vk of valueKeys) {
      const col = columnName(pivotValue, vk);
      allPivotCols.add(col);
      const n = valueTransform(vk, getCellNumber(table, i, vk), pivotValue);
      row[col] = Number(row[col] ?? 0) + n;
    }
  }

  return Array.from(byRowKey.values()).map((row) => {
    for (const col of allPivotCols) {
      if (row[col] === undefined) {
        row[col] = fill;
      }
    }
    return row;
  });
}
