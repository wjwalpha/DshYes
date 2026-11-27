/**
 * Shared dashboard snapshot contract between the host tool (ha_dashboard)
 * and the browser client node. The marker literal is duplicated deliberately
 * so neither side needs a runtime import of the other.
 *
 * Shape (runtime):
 * {
 *   kind: 'smarthome-dashboard',
 *   generatedAt: string,                 // ISO 8601
 *   entities: [{ entity_id, state, friendly_name, unit? }],
 *   scenes:   [{ entity_id, friendly_name }],
 *   events:   [{ entity_id, state, old_state, last_changed }],
 * }
 */

export const DASHBOARD_META_KIND = "smarthome-dashboard";
