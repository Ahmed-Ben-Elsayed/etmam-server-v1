CREATE TYPE "HomeServicesSource" AS ENUM ('LEGAL', 'CONSULTING');

CREATE TABLE "HomeServicesSettings" (
    "id" SERIAL NOT NULL,
    "source" "HomeServicesSource" NOT NULL DEFAULT 'LEGAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeServicesSettings_pkey" PRIMARY KEY ("id")
);
