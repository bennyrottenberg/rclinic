-- AlterTable: add treatment_type, drop plan
ALTER TABLE "treatments" ADD COLUMN "treatment_type" TEXT;
ALTER TABLE "treatments" DROP COLUMN IF EXISTS "plan";
