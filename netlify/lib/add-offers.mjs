// Adds new Dell offers to the dell_offers table. Used by the hourly Airtable sync.
// Every offer needs a source_ref; the table has a unique source_ref, so an offer that is already
// saved is reported as "duplicate" and left alone, and so is a repeat of a live offer (see sameDevice). New rows always start with status "new".
import { cleanOffer } from "../functions/dell-offers.mjs";

// Same device offered again in a newer email gets a new source_ref, so source_ref alone lets repeats in.
// An offer is a repeat when a live (new or listed) offer already has the same model and the same
// processor, memory and storage (or, when those are missing, the same Universe Direct product link).
const norm = (s) => String(s || "").toLowerCase().replace(/^dell\s+/, "").replace(/[^a-z0-9]+/g, "");
const specs = (o) => [norm(o.cpu), norm(o.ram), norm(o.storage)];
const sameDevice = (a, b) => {
  if (norm(a.model) !== norm(b.model)) return false;
  const sa = specs(a), sb = specs(b);
  // Same model with the same processor, memory and storage is the same device, even when the emails
  // link to different Universe Direct pages (a "-a" copy of a product page, for example).
  if (sa.every(Boolean) && sb.every(Boolean)) return sa.every((x, i) => x === sb[i]);
  if (a.source_url && b.source_url) return a.source_url.replace(/\/+$/, "") === b.source_url.replace(/\/+$/, "");
  return sa.every((x, i) => x === sb[i]);
};

export const addOffers = async (db, list) => {
  const results = [];
  let live = null; // live offers, read once, and extended as this run adds more
  for (const item of list) {
    const ref = item && typeof item === "object" && typeof item.source_ref === "string" ? item.source_ref.trim() : "";
    if (!ref) {
      results.push({ source_ref: null, result: "invalid", error: "source_ref is required." });
      continue;
    }
    const checked = cleanOffer({ ...item, source_ref: ref, status: "new" });
    if (checked.error) {
      results.push({ source_ref: ref, result: "invalid", error: checked.error });
      continue;
    }
    const v = checked.value;
    if (live === null) {
      live = await db.sql`SELECT id::int AS id, model, cpu, ram, storage, source_url FROM dell_offers WHERE status IN ('new', 'listed')`;
    }
    const twin = live.find((o) => sameDevice(o, v));
    if (twin) {
      results.push({ source_ref: ref, result: "duplicate", same_as: twin.id });
      continue;
    }
    const notes = v.notes || "Added automatically from the Morning Brief.";
    const rows = await db.sql`
      INSERT INTO dell_offers
        (model, cpu, ram, storage, screen, unit_condition, supplier,
         supplier_price_excl_vat, our_price_excl_vat, source_ref, source_url, first_seen, status, notes)
      VALUES
        (${v.model}, ${v.cpu}, ${v.ram}, ${v.storage}, ${v.screen}, ${v.unit_condition}, ${v.supplier},
         ${v.supplier_price_excl_vat}, ${v.our_price_excl_vat}, ${v.source_ref}, ${v.source_url},
         COALESCE(${v.first_seen}::date, CURRENT_DATE), 'new', ${notes})
      ON CONFLICT (source_ref) DO NOTHING
      RETURNING id::int AS id`;
    if (rows.length) live.push({ id: rows[0].id, model: v.model, cpu: v.cpu, ram: v.ram, storage: v.storage, source_url: v.source_url });
    results.push(rows.length ? { source_ref: ref, result: "added", id: rows[0].id } : { source_ref: ref, result: "duplicate" });
  }
  return results;
};
