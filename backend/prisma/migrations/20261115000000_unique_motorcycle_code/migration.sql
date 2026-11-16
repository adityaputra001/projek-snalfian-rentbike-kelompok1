-- Enforce unit-code uniqueness even when requests arrive concurrently.
CREATE UNIQUE INDEX "Motorcycle_code_key" ON "Motorcycle"("code");
