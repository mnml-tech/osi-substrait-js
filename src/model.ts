/**
 * OSI core metadata types aligned with `osi-schema.json` and the
 * {@link https://github.com/mnml-tech/osi-substrait | osi-substrait} Rust crate JSON shape.
 *
 * @see {@link https://github.com/open-semantic-interchange/OSI | Open Semantic Interchange}
 */

/** Serde `SCREAMING_SNAKE_CASE` dialect labels. */
export type Dialect = 'ANSI_SQL' | 'SNOWFLAKE' | 'MDX' | 'TABLEAU' | 'DATABRICKS';

export type Vendor = 'COMMON' | 'SNOWFLAKE' | 'SALESFORCE' | 'DBT' | 'DATABRICKS';

export interface DialectExpression {
  dialect: Dialect;
  expression: string;
}

export interface Expression {
  dialects: DialectExpression[];
}

export interface FieldDimension {
  is_time?: boolean;
}

/** Structured AI context; arbitrary extra keys are allowed (JSON Schema additionalProperties). */
export interface AiContextStructured {
  instructions?: string;
  synonyms?: string[];
  examples?: string[];
  [key: string]: unknown;
}

/** Plain string or structured object. */
export type AiContext = string | AiContextStructured;

export interface CustomExtension {
  vendor_name: Vendor;
  /** Often a JSON document serialized as a string. */
  data: string;
}

export interface Field {
  name: string;
  expression: Expression;
  dimension?: FieldDimension;
  label?: string;
  description?: string;
  ai_context?: AiContext;
  custom_extensions?: CustomExtension[];
}

export interface Dataset {
  name: string;
  source: string;
  primary_key?: string[];
  unique_keys?: string[][];
  description?: string;
  ai_context?: AiContext;
  fields?: Field[];
  custom_extensions?: CustomExtension[];
}

export interface Relationship {
  name: string;
  from: string;
  to: string;
  from_columns: string[];
  to_columns: string[];
  ai_context?: AiContext;
  custom_extensions?: CustomExtension[];
}

export interface Metric {
  name: string;
  expression: Expression;
  description?: string;
  ai_context?: AiContext;
  custom_extensions?: CustomExtension[];
}

/** One semantic model (OSI `semantic_model[]` item). */
export interface SemanticModel {
  name: string;
  description?: string;
  ai_context?: AiContext;
  datasets: Dataset[];
  relationships?: Relationship[];
  metrics?: Metric[];
  custom_extensions?: CustomExtension[];
}

/** Full OSI document (`version` + `semantic_model` array). */
export interface OsiDocument {
  version: string;
  dialects?: Dialect[];
  vendors?: Vendor[];
  semantic_model: SemanticModel[];
}
