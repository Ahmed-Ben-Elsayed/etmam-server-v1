ALTER TABLE "offers" ADD COLUMN "slug" TEXT;

UPDATE "offers"
SET "slug" = COALESCE(
  NULLIF(
    regexp_replace(
      regexp_replace(lower(COALESCE("titleEn", "titleAr", 'offer')), '[^a-z0-9]+', '-', 'g'),
      '(^-|-$)',
      '',
      'g'
    ),
    ''
  ),
  'offer'
) || '-' || "id";

ALTER TABLE "offers" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "offers_slug_key" ON "offers"("slug");

ALTER TABLE "Seo" ADD COLUMN "offerId" INTEGER;
CREATE UNIQUE INDEX "Seo_offerId_key" ON "Seo"("offerId");

ALTER TABLE "Seo"
ADD CONSTRAINT "Seo_offerId_fkey"
FOREIGN KEY ("offerId") REFERENCES "offers"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
