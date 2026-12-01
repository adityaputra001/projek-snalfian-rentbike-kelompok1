BEGIN;

CREATE TYPE "MotorcycleStatus_new" AS ENUM ('AVAILABLE', 'RENTED', 'MAINTENANCE');

ALTER TABLE "Motorcycle" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Motorcycle" ALTER COLUMN "status" TYPE "MotorcycleStatus_new"
    USING ("status"::text::"MotorcycleStatus_new");

DROP TYPE "MotorcycleStatus";
ALTER TYPE "MotorcycleStatus_new" RENAME TO "MotorcycleStatus";
ALTER TABLE "Motorcycle" ALTER COLUMN "status" SET DEFAULT 'AVAILABLE'::"MotorcycleStatus";

COMMIT;
