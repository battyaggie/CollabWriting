/**
 * The class list: first names the teacher pastes in on the class page, so that groups can be planned before
 * class and students land straight in their group when they join (they pick their name from the list).
 * Names are compared the same way as nicknames for PINs (server/pin.mjs): case and extra spaces do not count.
 */

/** "Anna  M." and "anna m." are the same name. */
export function nameKey(name: string): string {
  return String(name ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function cleanName(name: string): string {
  return String(name ?? "").normalize("NFKC").trim().replace(/\s+/g, " ");
}

export const MAX_NAME_LENGTH = 40;
export const MAX_CLASS_LIST = 200;

/** Header cells that are skipped when a list is pasted with its column title (e.g. from Excel or Moodle). */
const HEADERS = new Set(["first name", "firstname", "vorname", "name", "names", "student", "students"]);

export interface ParsedClassList {
  names: string[];
  /** Names that appear more than once (compared without case), as typed the first time. */
  duplicates: string[];
  /** Names longer than MAX_NAME_LENGTH. */
  tooLong: string[];
}

/**
 * One name per line. A line pasted from a spreadsheet (cells separated by tabs, semicolons or commas) keeps only
 * its first cell, so pasting the first-name column together with others still gives first names only.
 */
export function parseClassList(text: string): ParsedClassList {
  const names: string[] = [];
  const seen = new Map<string, string>();
  const duplicates: string[] = [];
  const tooLong: string[] = [];
  for (const line of String(text ?? "").split(/\r?\n/)) {
    const first = line.split(/[\t;,]/).map(cleanName).find((c) => c.length > 0) ?? "";
    if (!first) continue;
    if (names.length === 0 && HEADERS.has(nameKey(first))) continue;
    const key = nameKey(first);
    if (seen.has(key)) {
      if (!duplicates.some((d) => nameKey(d) === key)) duplicates.push(seen.get(key)!);
      continue;
    }
    if (first.length > MAX_NAME_LENGTH) tooLong.push(first);
    seen.set(key, first);
    names.push(first);
  }
  return { names, duplicates, tooLong };
}

/** The group (by id) whose planned names include this name, or null. */
export function plannedGroupFor(name: string, groups: { id: string; plannedNames?: string[] }[]): string | null {
  const key = nameKey(name);
  if (!key) return null;
  const g = groups.find((gr) => (gr.plannedNames ?? []).some((n) => nameKey(n) === key));
  return g ? g.id : null;
}

/** Spreads names over `groupCount` groups at random, as evenly as possible. Returns group index (0-based) per name. */
export function randomPlan(names: string[], groupCount: number, random: () => number = Math.random): Record<string, number> {
  const a = [...names];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const out: Record<string, number> = {};
  a.forEach((n, i) => (out[n] = i % Math.max(1, groupCount)));
  return out;
}
