import type { Result } from "../types";
const equalCell = (a: unknown, b: unknown): boolean =>
  typeof a === "number" && typeof b === "number"
    ? Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b))
    : a instanceof Uint8Array && b instanceof Uint8Array
      ? String(a) === String(b)
      : a === b;
const equalRow = (a: unknown[], b: unknown[]) =>
  a.length === b.length && a.every((x, i) => equalCell(x, b[i]));
export function equalResults(
  a: Result | undefined,
  b: Result | undefined,
  ordered = false,
) {
  if (!a || !b) return !a && !b;
  if (
    a.columns.length !== b.columns.length ||
    a.values.length !== b.values.length
  )
    return false;
  if (ordered) return a.values.every((r, i) => equalRow(r, b.values[i]));
  const remaining = [...b.values];
  for (const row of a.values) {
    const i = remaining.findIndex((r) => equalRow(row, r));
    if (i < 0) return false;
    remaining.splice(i, 1);
  }
  return true;
}
export function csv(r: Result) {
  const cell = (v: unknown) => {
    let s = v === null ? "" : String(v);
    if (/^[\s]*[=+\-@]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return (
    "\ufeff" +
    [r.columns, ...r.values].map((row) => row.map(cell).join(",")).join("\r\n")
  );
}
