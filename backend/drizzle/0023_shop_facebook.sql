-- The shop's Facebook page (Felix, 13 Dec), like the details in 0010.
-- Only where none is set, so a link she typed in Butiksoplysninger stays.
UPDATE "shop_details" SET "facebook_url" = 'https://www.facebook.com/Blomsterdekorator' WHERE "facebook_url" IS NULL;
