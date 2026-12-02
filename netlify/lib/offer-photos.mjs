// Daily watch on the Universe Direct product photo of every Dell offer that is not sold or dropped.
//
// Why: the website picture of an offer is built once, on the staff page, from the supplier's photo and then stored.
// If Universe Direct swaps the product photo (a new unit shot, a different angle, a corrected model), the stored
// picture no longer matches. This looks at the main photo in Universe Direct's public product feed and compares it
// with the photo seen last time.
//
//   first look at an offer     -> remember the photo (nothing to report)
//   photo unchanged            -> nothing
//   photo changed              -> remember the new photo, point the offer's supplier photo link at it (when staff had not
//                                 chosen another photo themselves) and, if the offer already has a website picture,
//                                 mark it "photo changed" so staff rebuild the picture. The finished picture and the
//                                 live website card are never changed or taken down by this check.
//
// Public data only. Matching is by the offer's own Universe Direct product address (its slug), so no extra links are stored.
import { IMAGE_URL_RE } from "../functions/dell-offers.mjs";

export const SUPPLIER_BASE = "https://www.universedirect.co.za";
const UA = "PNS-morning-photo-check/1.0";
const TIMEOUT_MS = 15000;
const PRODUCT_RE = /^https:\/\/www\.universedirect\.co\.za\/product\/([a-z0-9-]+)\/?(?:[?#].*)?$/i;

export const slugFromUrl = (url) => {
  const m = PRODUCT_RE.exec(String(url || "").trim());
  return m ? m[1].toLowerCase() : null;
};

// Full-size address: drop a "-300x433" size suffix if there is one, and only accept Universe Direct uploads.
export const cleanImage = (src) => {
  const u = String(src || "").replace(/-\d+x\d+(\.\w+)$/, "$1");
  return IMAGE_URL_RE.test(u) ? u : null;
};

// One request per offer: Universe Direct's feed lets us ask for a product by its slug.
export const fetchProductImage = async (fetchFn, slug) => {
  const url = `${SUPPLIER_BASE}/wp-json/wc/store/v1/products?slug=${encodeURIComponent(slug)}`;
  const res = await fetchFn(url, { headers: { "user-agent": UA, accept: "application/json" }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`Universe Direct answered ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Universe Direct sent something unexpected");
  const p = data.find((x) => slugFromUrl(x && x.permalink) === slug);
  if (!p) return { found: false, image: null };
  const first = Array.isArray(p.images) && p.images.length ? p.images[0] : null;
  return { found: true, image: first ? cleanImage(first.src) : null };
};

const same = (a, b) => cleanImage(a) !== null && cleanImage(a) === cleanImage(b);

// Pure decision for one offer. Returns what to do, never touches the database.
export const decide = (offer, now) => {
  if (!now.found) return { action: "gone" };
  if (!now.image) return { action: "no-photo" };
  if (!offer.supplier_image_seen) return { action: "baseline", image: now.image };
  if (same(offer.supplier_image_seen, now.image)) return { action: "same" };
  // staff keep their own chosen photo link when it was not the supplier's photo at the time
  const followLink = !offer.image_url || same(offer.image_url, offer.supplier_image_seen);
  return { action: "changed", image: now.image, followLink, stale: !!offer.photo_ok };
};

export const watchOfferPhotos = async ({ db, fetchFn = fetch, log = console, pauseMs = 250, budgetMs = 20000 }) => {
  const started = Date.now();
  const out = { checked: 0, baselined: 0, changed: [], gone: [], no_photo: 0, errors: 0 };
  let offers;
  try {
    offers = await db.sql`
      SELECT id::int AS id, model, source_url, image_url, supplier_image_seen, photo_ok
      FROM dell_offers
      WHERE status IN ('new', 'listed') AND source_url IS NOT NULL
      ORDER BY image_watch_at ASC NULLS FIRST, id
      LIMIT 120`;
  } catch (err) {
    log.error("photo-watch: could not read offers:", err && err.message ? err.message : err);
    out.errors++;
    return out;
  }
  for (const o of offers) {
    if (Date.now() - started > budgetMs) { out.stopped_early = true; break; } // finish inside the function time limit; the rest go first next time
    const slug = slugFromUrl(o.source_url);
    if (!slug) continue;
    try {
      const now = await fetchProductImage(fetchFn, slug);
      out.checked++;
      const d = decide(o, now);
      if (d.action === "baseline") {
        await db.sql`UPDATE dell_offers SET supplier_image_seen = ${d.image}, image_watch_at = NOW() WHERE id = ${o.id}`;
        out.baselined++;
      } else if (d.action === "changed") {
        await db.sql`
          UPDATE dell_offers
          SET supplier_image_seen = ${d.image},
              image_url = CASE WHEN ${d.followLink}::boolean THEN ${d.image} ELSE image_url END,
              image_checked_at = CASE WHEN ${d.followLink}::boolean THEN NULL ELSE image_checked_at END,
              photo_stale = CASE WHEN ${d.stale}::boolean THEN TRUE ELSE photo_stale END,
              image_changed_at = NOW(), image_watch_at = NOW()
          WHERE id = ${o.id}`;
        out.changed.push({ id: o.id, model: o.model, stale: d.stale });
      } else if (d.action === "gone") {
        out.gone.push({ id: o.id, model: o.model });
        await db.sql`UPDATE dell_offers SET image_watch_at = NOW() WHERE id = ${o.id}`;
      } else {
        if (d.action === "no-photo") out.no_photo++;
        await db.sql`UPDATE dell_offers SET image_watch_at = NOW() WHERE id = ${o.id}`;
      }
    } catch (err) {
      out.errors++;
      log.error("photo-watch:", o.model, err && err.message ? err.message : err);
    }
    if (pauseMs) await new Promise((r) => setTimeout(r, pauseMs));
  }
  return out;
};

// Instant, no network: the offers whose Universe Direct photo changed and still need attention
// (website picture out of date, or changed in the last 36 hours). Used by the morning stock check.
export const readPhotoChanges = async ({ db }) => {
  const rows = await db.sql`
    SELECT id::int AS id, model, photo_stale
    FROM dell_offers
    WHERE status IN ('new', 'listed')
      AND (photo_stale = TRUE OR image_changed_at > NOW() - INTERVAL '36 hours')
    ORDER BY id`;
  return { checked: 0, baselined: 0, changed: rows.map((r) => ({ id: r.id, model: r.model, stale: !!r.photo_stale })), gone: [], no_photo: 0, errors: 0 };
};
