-- CreateEnum
CREATE TYPE "activity_status" AS ENUM ('ran', 'skipped', 'failed');

-- CreateTable
CREATE TABLE "activity" (
    "id" SERIAL NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "activity_status" NOT NULL,
    "detail" TEXT,
    "routine_id" INTEGER,
    "light_id" INTEGER,
    "routine_name" TEXT NOT NULL,
    "light_name" TEXT NOT NULL,
    "action_on" BOOLEAN NOT NULL,
    "brightness" INTEGER,
    "kelvin" INTEGER,

    CONSTRAINT "activity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "activity_occurred_at_idx" ON "activity"("occurred_at" DESC);

-- AddForeignKey
ALTER TABLE "activity" ADD CONSTRAINT "activity_routine_id_fkey" FOREIGN KEY ("routine_id") REFERENCES "routines"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity" ADD CONSTRAINT "activity_light_id_fkey" FOREIGN KEY ("light_id") REFERENCES "lights"("id") ON DELETE SET NULL ON UPDATE CASCADE;
