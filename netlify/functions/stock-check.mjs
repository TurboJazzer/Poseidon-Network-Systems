// Runs every morning (scheduled function, no public address): 23:00 UTC, which is 06:00 in Bangkok and 01:00 in South Africa,
// so the result is ready before the 07:00 Bangkok Morning Brief and before the Cape Town team start.
// Reads the public refurbished Dell page, checks each product against Universe Direct's public stock, saves the
// report for /staff/stock-check.html and emails it. It also lists the offers whose Universe Direct photo changed (a separate early function, photo-watch, looks at the photos) and flags
// the offer when the photo changes (the finished website picture is never touched; staff rebuild it). It only reports: it never changes a card on the website.
//
// Email uses the settings the site already has: RESEND_API_KEY plus STOCK_CHECK_TO and STOCK_CHECK_FROM
// (falls back to BILL_REVIEW_TO and BILL_REVIEW_FROM). Without them the report is still saved and shown on the staff page.
import { getDatabase } from "@netlify/database";
import { runStockCheck } from "../lib/supplier-stock.mjs";

export default async () => {
  try {
    await runStockCheck({ db: getDatabase() });
  } catch (err) {
    if (err && err.name === "MissingDatabaseConnectionError") console.log("stock-check: database not connected yet.");
    else console.error("stock-check error:", err && err.message ? err.message : err);
  }
};

export const config = { schedule: "0 23 * * *" };
