CREATE TABLE "MotorcycleModel" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "engineCc" INTEGER NOT NULL,
    "aliases" TEXT[] NOT NULL,
    "variantNote" TEXT NOT NULL DEFAULT '',
    "sourceUrl" TEXT NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MotorcycleModel_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "MotorcycleModel_engineCc_check" CHECK ("engineCc" > 0)
);
CREATE UNIQUE INDEX "MotorcycleModel_slug_key" ON "MotorcycleModel"("slug");
CREATE INDEX "MotorcycleModel_brand_model_idx" ON "MotorcycleModel"("brand", "model");
