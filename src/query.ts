/**
 * Semantic query request shape for {@link https://github.com/mnml-tech/osi-substrait | osi-substrait}
 * (`SemanticQuery` / `FilterSpec`).
 *
 * Which semantic model to use is **not** part of this object — the host passes it separately
 * (e.g. URL path, function argument) when calling `bind_query`.
 */

/** Predicate on `dataset.field`. */
export interface FilterSpec {
  field: string;
  /**
   * If omitted, typical servers default to `in` when `value` is a JSON array, else `eq`.
   *
   * Use **`eq_field`** (or **`eq_column`**) with `value` set to a string **`dataset.field`**
   * reference for row-wise **column = column** filters (e.g. month-end: `day` equals `month_days`).
   */
  operator?: string;
  value: unknown;
}

/**
 * Query: `GROUP BY` field refs, metrics, filters, optional dataset anchor for metrics-only queries.
 * JSON may use `groupBy` (camelCase) or `group_by` (serde alias).
 */
export interface SemanticQuery {
  /** `dataset.field` keys for `GROUP BY`. */
  group_by?: string[];
  /** camelCase alias for `group_by` */
  groupBy?: string[];
  metrics?: string[];
  filters?: FilterSpec[];
  /** When no field refs appear in `group_by` or filters, selects the scan target for metrics-only queries. */
  dataset?: string;
}
