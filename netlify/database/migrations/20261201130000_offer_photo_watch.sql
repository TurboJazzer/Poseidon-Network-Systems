-- Watches the Universe Direct product photo for each Dell offer.
--   supplier_image_seen : the main product photo Universe Direct showed the last time the daily check looked
--   photo_stale         : TRUE when that photo changed after the Poseidon website picture was made
--   image_changed_at    : when the change was noticed
--   image_watch_at      : when the daily check last looked at this offer
-- The finished website picture (card_image) is never touched by the check. Staff rebuild it on the Dell offers page,
-- which clears photo_stale.
ALTER TABLE dell_offers ADD COLUMN IF NOT EXISTS supplier_image_seen TEXT;
ALTER TABLE dell_offers ADD COLUMN IF NOT EXISTS photo_stale BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE dell_offers ADD COLUMN IF NOT EXISTS image_changed_at TIMESTAMPTZ;
ALTER TABLE dell_offers ADD COLUMN IF NOT EXISTS image_watch_at TIMESTAMPTZ;
