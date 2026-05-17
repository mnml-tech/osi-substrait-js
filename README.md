# osi-substrait-js

TypeScript types for [**Open Semantic Interchange (OSI)**](https://github.com/open-semantic-interchange/OSI) documents, the [**osi-substrait**](https://github.com/mnml-tech/osi-substrait) **`SemanticQuery`** JSON shape, and **Apache Arrow** helpers for query results.

HTTP clients live in your app (BFF, browser); this package handles types, query JSON, and Arrow `Table` utilities.

## Install

```sh
npm install osi-substrait-js apache-arrow
```

(`apache-arrow` is a peer dependency of `osi-substrait-js/arrow`.)

## OSI & query types

```typescript
import type { OsiDocument, SemanticQuery } from 'osi-substrait-js';
import { semanticQueryToJson } from 'osi-substrait-js';

const q: SemanticQuery = {
  metrics: ['row_count'],
  dataset: 'fact',
};

const body = JSON.stringify(semanticQueryToJson(q));
```

## Arrow (Table-first)

```typescript
import {
  parseArrowTable,
  resolveColumnName,
  getCellNumber,
  columnAsNumbers,
  pivotWide,
  tableToJsonRows,
} from 'osi-substrait-js/arrow';

const buffer: ArrayBuffer = await response.arrayBuffer();
const table = parseArrowTable(buffer);

// Column access (resolves `dataset.field` or short names like `year_mm`)
getCellNumber(table, 0, 'people_daily.starters');

// Optional: wide pivot for charts
const wide = pivotWide(table, {
  rowKeys: ['people_daily.year_mm'],
  pivotKey: 'people_daily.employment_type_name',
  valueKeys: ['starters', 'turnover'],
});

// Optional: JSON rows at the UI boundary only
const rows = tableToJsonRows(table);
```

## Exports

| Entry | Contents |
|--------|-----------|
| `osi-substrait-js` | OSI model types, `SemanticQuery`, `semanticQueryToJson` |
| `osi-substrait-js/arrow` | `parseArrowTable`, schema/accessors, `pivotWide`, `tableToJsonRows` |

## License

MIT OR Apache-2.0
