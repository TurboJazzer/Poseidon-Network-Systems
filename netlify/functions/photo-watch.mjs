// Runs every morning (scheduled function, no public address): 22:00 UTC, which is 05:00 in Bangkok, an hour before the
// stock check. Looks at the Universe Direct photo of each Dell offer and flags the offer when the photo changed.
// It only sets a flag on the offer: the finished website picture is never touched (staff rebuild it).
// It has its own time budget and carries on where it stopped next time, so it can never hold up the stock check.
import { getDatabase } from "@netlify/database";
import { watchOfferPhotos } from "../lib/offer-photos.mjs";

export default async () => {
  try {
    const out = await watchOfferPhotos({ db: getDatabase() });
    console.log("photo-watch:", JSON.stringify({ checked: out.checked, baselined: out.baselined, changed: out.changed.length, gone: out.gone.length, errors: out.errors, stopped_early: !!out.stopped_early }));
  } catch (err) {
    if (err && err.name === "MissingDatabaseConnectionError") console.log("photo-watch: database not connected yet.");
    else console.error("photo-watch error:", err && err.message ? err.message : err);
  }
};

export const config = { schedule: "0 22 * * *" };
