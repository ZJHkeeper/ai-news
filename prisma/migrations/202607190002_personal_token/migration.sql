CREATE TABLE IF NOT EXISTS "PersonalAdminToken" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "tokenHash" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PersonalAdminToken_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "PersonalAdminToken_singleton" CHECK ("id" = 1)
);
