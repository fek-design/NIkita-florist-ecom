-- The shop's CVR number from the public register (checked by Felix, 5 Dec;
-- change legal-and-help-pages). Only fills an empty field, so a number the
-- owner saves in "Butiksoplysninger" is never overwritten.
UPDATE "shop_details" SET "cvr" = '34815356' WHERE "id" = 1 AND "cvr" IS NULL;
