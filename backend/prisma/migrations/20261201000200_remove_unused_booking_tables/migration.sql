BEGIN;

LOCK TABLE "Booking", "Customer" IN ACCESS EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM "Booking") OR EXISTS (SELECT 1 FROM "Customer") THEN
        RAISE EXCEPTION 'Booking and Customer must both be empty before removal';
    END IF;
END
$$;

DROP TABLE "Booking";
DROP TABLE "Customer";
DROP TYPE "BookingStatus";

COMMIT;
