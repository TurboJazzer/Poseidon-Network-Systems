// One rule for "is this the same device?", used by the Airtable sync (add-offers.mjs).
// The staff page (staff/dell-offers.html) carries a copy of the same functions: keep them in step.
// Emails word the same machine differently ("Intel Core i5-8500 (6-core)", "i5-8th Gen", "Core i5, 10th Gen"),
// so compare what matters: model, processor family and generation, memory size, storage size.
const lc = (s) => String(s || "").toLowerCase();
export const normModel = (s) => lc(s).replace(/^dell\s+/, "").replace(/[^a-z0-9]+/g, "");

export const cpuKey = (c) => {
  c = lc(c);
  let m = c.match(/xeon\s*(gold|silver|bronze|platinum)?\s*-?\s*([0-9]{4}[a-z+]*)/);
  if (m) return "xeon" + (m[1] || "") + m[2];
  m = c.match(/i([3579])\s*-?\s*(\d{4,5})[a-z]*/);          // i5-8500, i5-10500T, i7-1185G7 (4-5 digit model number)
  if (m) return "i" + m[1] + "-" + (m[2].length === 5 ? m[2].slice(0, 2) : m[2].slice(0, 1));
  m = c.match(/i([3579])\D{0,12}?(\d{1,2})\s*(?:th|st|nd|rd)/);   // i5-10th Gen, Core i5, 10th Gen
  if (m) return "i" + m[1] + "-" + m[2];
  return c.replace(/[^a-z0-9]+/g, "");
};
export const ramKey = (r) => { const m = lc(r).match(/(\d+)\s*gb/); return m ? m[1] : lc(r).replace(/[^a-z0-9]+/g, ""); };
export const storageKey = (s) => {
  const m = lc(s).match(/(\d+(?:\.\d+)?)\s*(gb|tb)/);
  return m ? String(Math.round(Number(m[1]) * (m[2] === "tb" ? 1000 : 1))) : lc(s).replace(/[^a-z0-9]+/g, "");
};
const trim = (u) => String(u || "").replace(/\/+$/, "");

export const sameDevice = (a, b) => {
  if (normModel(a.model) !== normModel(b.model)) return false;
  const sa = [cpuKey(a.cpu), ramKey(a.ram), storageKey(a.storage)], sb = [cpuKey(b.cpu), ramKey(b.ram), storageKey(b.storage)];
  const same = sa.every((x, i) => x === sb[i]);
  if (sa.every(Boolean) && sb.every(Boolean)) return same;
  if (a.source_url && b.source_url) return trim(a.source_url) === trim(b.source_url);
  return same;
};
