import { Table, tableFromIPC } from 'apache-arrow';

/**
 * Decode Arrow IPC **stream** or **file** bytes to a {@link Table}.
 *
 * @param buffer - e.g. `await response.arrayBuffer()` from data-api
 */
export function parseArrowTable(buffer: ArrayBuffer): Table {
  if (buffer.byteLength === 0) {
    return new Table();
  }
  return tableFromIPC(buffer);
}
