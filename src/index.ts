/**
 * **osi-substrait-js** — TypeScript types for **Open Semantic Interchange (OSI)** metadata,
 * the **osi-substrait** {@link SemanticQuery} shape, and **Apache Arrow** helpers (`osi-substrait-js/arrow`).
 *
 * @packageDocumentation
 * @see {@link https://github.com/open-semantic-interchange/OSI | OSI specification}
 * @see {@link https://github.com/mnml-tech/osi-substrait | osi-substrait (Rust)}
 */

export type {
  Dialect,
  Vendor,
  DialectExpression,
  Expression,
  FieldDimension,
  AiContextStructured,
  AiContext,
  CustomExtension,
  Field,
  Dataset,
  Relationship,
  Metric,
  SemanticModel,
  OsiDocument,
} from './model.js';

export type { SemanticQuery, FilterSpec } from './query.js';

export { semanticQueryToJson } from './querySerialize.js';
