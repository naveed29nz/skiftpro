/**
 * Seasonal lottery slots on the weekly Loddtelling form.
 * Each slot is its own loddtelling row. The row key is loddtype
 * (custom_1 … custom_4) and the editable name is loddtype_label.
 * A week saved before a slot existed has no row, so that slot stays blank.
 */
export const CUSTOM_KEYS = ['custom_1', 'custom_2', 'custom_3', 'custom_4'];

/** @typedef {{ butikk?: string, team?: string, uke_nummer?: number, year?: number, loddtype?: string, loddtype_label?: string }} LoddRow */
/** @typedef {{ butikk?: string, weekNum?: number, year?: number }} WeekScope */
/** @typedef {WeekScope & { records?: LoddRow[] | null, previousNames?: Record<string, string> | null, sameWeek?: boolean }} CustomNameOptions */

export function emptyCustomNames() {
  return Object.fromEntries(CUSTOM_KEYS.map((key) => [key, '']));
}

/**
 * @param {LoddRow | null | undefined} row
 * @param {WeekScope} scope
 */
function rowMatchesWeek(row, scope) {
  if (!row) return false;
  return row.uke_nummer === scope.weekNum
    && row.year === scope.year
    && (row.team || row.butikk) === scope.butikk;
}

/**
 * Saved display names for one store-week. Missing slots are empty strings.
 * @param {LoddRow[] | null | undefined} records
 * @param {WeekScope} [scope]
 */
export function savedSeasonalNames(records, scope = {}) {
  const names = emptyCustomNames();
  const rows = Array.isArray(records) ? records : [];
  for (const key of CUSTOM_KEYS) {
    const existing = rows.find((row) => rowMatchesWeek(row, scope) && row.loddtype === key);
    if (existing?.loddtype_label) names[key] = existing.loddtype_label;
  }
  return names;
}

/**
 * Names to show for the seasonal slots.
 * Saved labels win. On the same store-week, a name the user has typed but
 * not saved is kept. Opening another week starts from that week's rows, so
 * a slot with no row (including custom_4 on older weeks) is empty.
 *
 * @param {CustomNameOptions} [options]
 */
export function resolveCustomNames(options = {}) {
  const names = emptyCustomNames();
  const previousNames = options.previousNames;
  if (options.sameWeek && previousNames && typeof previousNames === 'object') {
    for (const key of CUSTOM_KEYS) {
      if (typeof previousNames[key] === 'string') names[key] = previousNames[key];
    }
  }
  const saved = savedSeasonalNames(options.records, options);
  for (const key of CUSTOM_KEYS) {
    if (saved[key]) names[key] = saved[key];
  }
  return names;
}
