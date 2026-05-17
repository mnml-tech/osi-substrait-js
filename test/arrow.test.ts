import { strict as assert } from 'node:assert';
import { describe, it } from 'node:test';
import { tableFromArrays, tableToIPC } from 'apache-arrow';
import {
  columnAsNumbers,
  getCell,
  getCellNumber,
  parseArrowTable,
  pivotWide,
  resolveColumnName,
  tableToJsonRows,
} from '../src/arrow/index.js';

describe('parseArrowTable', () => {
  it('round-trips IPC', () => {
    const src = tableFromArrays({
      year_mm: ['202401', '202402'],
      employment_type_name: ['Employee', 'Consultant'],
      starters: [1, 2],
    });
    const buf = tableToIPC(src).buffer as ArrayBuffer;
    const table = parseArrowTable(buf);
    assert.equal(table.numRows, 2);
    assert.equal(resolveColumnName(table, 'people_daily.year_mm'), 'year_mm');
  });

  it('empty buffer yields empty table', () => {
    const table = parseArrowTable(new ArrayBuffer(0));
    assert.equal(table.numRows, 0);
  });
});

describe('resolveColumnName', () => {
  it('resolves unique tail', () => {
    const table = tableFromArrays({ year: [2024], year_mm: ['202401'] });
    assert.equal(resolveColumnName(table, 'people_daily.year_mm'), 'year_mm');
    assert.equal(resolveColumnName(table, 'people_daily.year'), 'year');
    assert.equal(resolveColumnName(table, 'missing'), undefined);
  });
});

describe('accessors', () => {
  it('reads numbers and strings', () => {
    const table = tableFromArrays({
      starters: [3, null],
      name: ['A', 'B'],
    });
    assert.equal(getCellNumber(table, 0, 'starters'), 3);
    assert.equal(getCellNumber(table, 1, 'starters'), 0);
    assert.deepEqual(columnAsNumbers(table, 'starters'), [3, 0]);
    assert.equal(getCell(table, 1, 'name'), 'B');
  });
});

describe('tableToJsonRows', () => {
  it('projects to json-safe rows', () => {
    const table = tableFromArrays({ n: [1] });
    const rows = tableToJsonRows(table);
    assert.deepEqual(rows, [{ n: 1 }]);
  });
});

describe('pivotWide', () => {
  it('pivots metrics by dimension', () => {
    const table = tableFromArrays({
      year_mm: ['202401', '202401', '202402'],
      employment_type_name: ['Employee', 'Consultant', 'Employee'],
      starters: [1, 2, 3],
      turnover: [10, 20, 30],
    });
    const wide = pivotWide(table, {
      rowKeys: ['year_mm'],
      pivotKey: 'employment_type_name',
      valueKeys: ['starters', 'turnover'],
      columnName: (p, k) => `${k}__${p}`,
    });
    assert.equal(wide.length, 2);
    const jan = wide.find((r) => r.year_mm === '202401');
    assert.ok(jan);
    assert.equal(jan!['starters__Employee'], 1);
    assert.equal(jan!['starters__Consultant'], 2);
    assert.equal(jan!['turnover__Employee'], 10);
  });
});
