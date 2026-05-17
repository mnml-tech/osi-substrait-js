import type { Table } from 'apache-arrow';
import { getCell } from './accessors.js';
import { columnNames } from './schema.js';

export type JsonSafePrimitive = string | number | boolean | null;

export type JsonSafeValue = JsonSafePrimitive | JsonSafeValue[] | { [key: string]: JsonSafeValue };

export type JsonSafeRow = { [column: string]: JsonSafeValue };

export type Int64JsonMode = 'string' | 'number';

export interface ToJsonSafeOptions {
  int64As?: Int64JsonMode;
  binaryAs?: 'base64' | 'hex';
}

const defaultOptions: Required<Pick<ToJsonSafeOptions, 'int64As' | 'binaryAs'>> = {
  int64As: 'string',
  binaryAs: 'base64',
};

function resolvedOptions(options?: ToJsonSafeOptions): Required<Pick<ToJsonSafeOptions, 'int64As' | 'binaryAs'>> {
  return {
    int64As: options?.int64As ?? defaultOptions.int64As,
    binaryAs: options?.binaryAs ?? defaultOptions.binaryAs,
  };
}

function bigintToNumberIfSafe(b: bigint): number {
  if (b > BigInt(Number.MAX_SAFE_INTEGER) || b < BigInt(Number.MIN_SAFE_INTEGER)) {
    throw new RangeError(
      `BigInt ${String(b)} is outside Number.MIN_SAFE_INTEGER..Number.MAX_SAFE_INTEGER; use int64As: 'string'.`,
    );
  }
  return Number(b);
}

function uint8ToBase64(bytes: Uint8Array): string {
  const chunk = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    const sub = bytes.subarray(i, i + chunk);
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

function uint8ToHex(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) {
    s += bytes[i]!.toString(16).padStart(2, '0');
  }
  return s;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  if (v === null || typeof v !== 'object') {
    return false;
  }
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
}

/**
 * Convert one Arrow cell value to a JSON-safe tree (for `JSON.stringify` / React props).
 */
export function toJsonSafeValue(value: unknown, options?: ToJsonSafeOptions): JsonSafeValue {
  const o = resolvedOptions(options);

  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === 'boolean' || typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'bigint') {
    return o.int64As === 'number' ? bigintToNumberIfSafe(value) : value.toString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    const view = value as ArrayBufferView;
    const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
    return o.binaryAs === 'hex' ? uint8ToHex(bytes) : uint8ToBase64(bytes);
  }
  if (Array.isArray(value)) {
    return value.map((x) => toJsonSafeValue(x, options));
  }
  if (isPlainObject(value)) {
    const out: { [k: string]: JsonSafeValue } = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = toJsonSafeValue(v, options);
    }
    return out;
  }
  return String(value);
}

/** Project an entire {@link Table} to JSON-safe row records (optional boundary for UI). */
export function tableToJsonRows(table: Table, options?: ToJsonSafeOptions): JsonSafeRow[] {
  const cols = columnNames(table);
  const rows: JsonSafeRow[] = [];
  for (let i = 0; i < table.numRows; i++) {
    const row: JsonSafeRow = {};
    for (const name of cols) {
      row[name] = toJsonSafeValue(getCell(table, i, name), options);
    }
    rows.push(row);
  }
  return rows;
}

export function createArrowAwareJsonReplacer(
  options?: ToJsonSafeOptions,
): (this: unknown, key: string, value: unknown) => unknown {
  const o = resolvedOptions(options);
  return (_key: string, value: unknown): unknown => {
    if (typeof value === 'bigint') {
      return o.int64As === 'number' ? bigintToNumberIfSafe(value) : value.toString();
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
      const view = value as ArrayBufferView;
      const bytes = new Uint8Array(view.buffer, view.byteOffset, view.byteLength);
      return o.binaryAs === 'hex' ? uint8ToHex(bytes) : uint8ToBase64(bytes);
    }
    return value;
  };
}
