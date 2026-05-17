import type { SemanticQuery } from './query.js';

/**
 * Build a plain object suitable for `JSON.stringify`, using `group_by` (typical Rust serde output).
 * Merges `groupBy` and `group_by` into `group_by`.
 */
export function semanticQueryToJson(query: SemanticQuery): Record<string, unknown> {
  const groupBy = query.group_by ?? query.groupBy;
  const { groupBy: _camel, group_by: _snake, ...rest } = query;
  const out: Record<string, unknown> = { ...rest };
  if (groupBy !== undefined && groupBy.length > 0) {
    out.group_by = groupBy;
  }
  return out;
}
