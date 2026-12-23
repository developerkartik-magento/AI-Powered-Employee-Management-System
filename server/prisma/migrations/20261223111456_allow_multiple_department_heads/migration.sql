-- DropIndex
DROP INDEX "Department_headId_key";

-- CreateIndex
CREATE INDEX "Department_headId_idx" ON "Department"("headId");
