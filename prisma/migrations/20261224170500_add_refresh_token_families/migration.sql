-- AlterTable
ALTER TABLE "refresh_tokens"
ADD COLUMN "family_id" VARCHAR(64) NOT NULL,
ADD COLUMN "used_at" TIMESTAMPTZ(6),
ADD COLUMN "family_expires_at" TIMESTAMPTZ(6) NOT NULL,
ADD COLUMN "claims" JSONB;

-- CreateIndex
CREATE INDEX "ix_refresh_tokens_family_id" ON "refresh_tokens"("family_id");

-- CreateTable
CREATE TABLE "revoked_token_families" (
    "family_id" VARCHAR(64) NOT NULL,
    "revoked_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "revoked_token_families_pkey" PRIMARY KEY ("family_id")
);

