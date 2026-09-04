-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "Status" AS ENUM ('PENDING', 'CONTACTED', 'COMPLETED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MessageFormStatus" AS ENUM ('UNREAD', 'READ');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headerHome" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "contentAr" TEXT NOT NULL,
    "contentEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "img" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headerHome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AboutFeature" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "aboutHomeId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutFeature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AboutHome" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "numOfSuccess" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutHome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlansFeatures" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "plansId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlansFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plans" (
    "id" SERIAL NOT NULL,
    "monthlyprice" DOUBLE PRECISION NOT NULL,
    "yearlyprice" DOUBLE PRECISION NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "tagAr" TEXT NOT NULL,
    "tagEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homeAdsFeatures" (
    "id" SERIAL NOT NULL,
    "count" INTEGER NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "homeAdsId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homeAdsFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homeAds" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homeAds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ServicesIntroduced" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "img" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServicesIntroduced_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "img" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Comment" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "content" TEXT NOT NULL,
    "blogId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Comment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Blog" (
    "id" SERIAL NOT NULL,
    "img" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "createdBy" TEXT NOT NULL,
    "readTime" TEXT NOT NULL,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Blog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdvertsMent" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "img" TEXT NOT NULL,

    CONSTRAINT "AdvertsMent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" SERIAL NOT NULL,
    "img" TEXT NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headerAbout" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headerAbout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AboutAbout" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "counter" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AboutAbout_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VisionMission" (
    "id" SERIAL NOT NULL,
    "visionTitleAr" TEXT NOT NULL,
    "visionTitleEn" TEXT NOT NULL,
    "visionDescAr" TEXT NOT NULL,
    "visionDescEn" TEXT NOT NULL,
    "visionImg" TEXT NOT NULL,
    "missionTitleAr" TEXT NOT NULL,
    "missionTitleEn" TEXT NOT NULL,
    "missionDescAr" TEXT NOT NULL,
    "missionDescEn" TEXT NOT NULL,
    "missionImg" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VisionMission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aboutAdsFeatures" (
    "id" SERIAL NOT NULL,
    "count" INTEGER NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "aboutAdsId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aboutAdsFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aboutAds" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "aboutAds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whychoiceFeatures" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "whychoiceId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "whychoiceFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "whychoice" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "whychoice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headerServices" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headerServices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legalServicesFeatures" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "legalServicesId" INTEGER NOT NULL,

    CONSTRAINT "legalServicesFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legalServicesconditions" (
    "id" SERIAL NOT NULL,
    "lineAr" TEXT NOT NULL,
    "lineEn" TEXT NOT NULL,
    "legalServicesId" INTEGER NOT NULL,

    CONSTRAINT "legalServicesconditions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legalServicesQuestions" (
    "id" SERIAL NOT NULL,
    "QuestionAr" TEXT NOT NULL,
    "QuestionEn" TEXT NOT NULL,
    "answerAr" TEXT NOT NULL,
    "answerEn" TEXT NOT NULL,
    "legalServicesId" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "legalServicesQuestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "legalServices" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "price" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "img" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "legalServices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headerConsultingServices" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headerConsultingServices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultingServicesFeatures" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "consultingServicesId" INTEGER NOT NULL,

    CONSTRAINT "consultingServicesFeatures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultingServicesconditions" (
    "id" SERIAL NOT NULL,
    "lineAr" TEXT NOT NULL,
    "lineEn" TEXT NOT NULL,
    "consultingServicesId" INTEGER NOT NULL,

    CONSTRAINT "consultingServicesconditions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultingServicesQuestions" (
    "id" SERIAL NOT NULL,
    "QuestionAr" TEXT NOT NULL,
    "QuestionEn" TEXT NOT NULL,
    "answerAr" TEXT NOT NULL,
    "answerEn" TEXT NOT NULL,
    "consultingServicesId" INTEGER NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "consultingServicesQuestions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "consultingServices" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "price" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "img" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "consultingServices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headeroffers" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headeroffers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offers" (
    "id" SERIAL NOT NULL,
    "img" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultationRequest" (
    "id" SERIAL NOT NULL,
    "fullName" TEXT NOT NULL,
    "companyName" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "contactMethod" TEXT,
    "preferredTime" TEXT,
    "serviceSlug" TEXT NOT NULL,
    "note" TEXT,
    "status" "Status" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsultationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headerBlogs" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headerBlogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partenerLogos" (
    "id" SERIAL NOT NULL,
    "img" TEXT NOT NULL,

    CONSTRAINT "partenerLogos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "headercontact" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descAr" TEXT NOT NULL,
    "descEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "headercontact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contactInfo" (
    "id" SERIAL NOT NULL,
    "whatsApp" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contactInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactForm" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" "MessageFormStatus" NOT NULL DEFAULT 'UNREAD',

    CONSTRAINT "ContactForm_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FastLink" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "fotterId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FastLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Social" (
    "id" SERIAL NOT NULL,
    "icon" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "fotterId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Social_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fotter" (
    "id" SERIAL NOT NULL,
    "logo" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fotter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TermsSection" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TermsSection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TermsItem" (
    "id" SERIAL NOT NULL,
    "contentAr" TEXT NOT NULL,
    "contentEn" TEXT NOT NULL,
    "sectionId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TermsItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Seo" (
    "id" SERIAL NOT NULL,
    "titleAr" TEXT,
    "titleEn" TEXT,
    "descriptionAr" TEXT,
    "descriptionEn" TEXT,
    "keywordsAr" TEXT,
    "keywordsEn" TEXT,
    "canonicalUrl" TEXT,
    "ogImage" TEXT,
    "pageName" TEXT,
    "blogId" INTEGER,
    "legalServiceId" INTEGER,
    "focusKeywordAr" TEXT,
    "focusKeywordEn" TEXT,
    "consultingServiceId" INTEGER,
    "indexable" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Seo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AboutFeature_titleEn_key" ON "AboutFeature"("titleEn");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Blog_slug_key" ON "Blog"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "legalServices_slug_key" ON "legalServices"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "consultingServices_slug_key" ON "consultingServices"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Seo_pageName_key" ON "Seo"("pageName");

-- CreateIndex
CREATE UNIQUE INDEX "Seo_blogId_key" ON "Seo"("blogId");

-- CreateIndex
CREATE UNIQUE INDEX "Seo_legalServiceId_key" ON "Seo"("legalServiceId");

-- CreateIndex
CREATE UNIQUE INDEX "Seo_consultingServiceId_key" ON "Seo"("consultingServiceId");

-- AddForeignKey
ALTER TABLE "AboutFeature" ADD CONSTRAINT "AboutFeature_aboutHomeId_fkey" FOREIGN KEY ("aboutHomeId") REFERENCES "AboutHome"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlansFeatures" ADD CONSTRAINT "PlansFeatures_plansId_fkey" FOREIGN KEY ("plansId") REFERENCES "Plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "homeAdsFeatures" ADD CONSTRAINT "homeAdsFeatures_homeAdsId_fkey" FOREIGN KEY ("homeAdsId") REFERENCES "homeAds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Comment" ADD CONSTRAINT "Comment_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "Blog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Blog" ADD CONSTRAINT "Blog_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "aboutAdsFeatures" ADD CONSTRAINT "aboutAdsFeatures_aboutAdsId_fkey" FOREIGN KEY ("aboutAdsId") REFERENCES "aboutAds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "whychoiceFeatures" ADD CONSTRAINT "whychoiceFeatures_whychoiceId_fkey" FOREIGN KEY ("whychoiceId") REFERENCES "whychoice"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legalServicesFeatures" ADD CONSTRAINT "legalServicesFeatures_legalServicesId_fkey" FOREIGN KEY ("legalServicesId") REFERENCES "legalServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legalServicesconditions" ADD CONSTRAINT "legalServicesconditions_legalServicesId_fkey" FOREIGN KEY ("legalServicesId") REFERENCES "legalServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "legalServicesQuestions" ADD CONSTRAINT "legalServicesQuestions_legalServicesId_fkey" FOREIGN KEY ("legalServicesId") REFERENCES "legalServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultingServicesFeatures" ADD CONSTRAINT "consultingServicesFeatures_consultingServicesId_fkey" FOREIGN KEY ("consultingServicesId") REFERENCES "consultingServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultingServicesconditions" ADD CONSTRAINT "consultingServicesconditions_consultingServicesId_fkey" FOREIGN KEY ("consultingServicesId") REFERENCES "consultingServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "consultingServicesQuestions" ADD CONSTRAINT "consultingServicesQuestions_consultingServicesId_fkey" FOREIGN KEY ("consultingServicesId") REFERENCES "consultingServices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FastLink" ADD CONSTRAINT "FastLink_fotterId_fkey" FOREIGN KEY ("fotterId") REFERENCES "fotter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Social" ADD CONSTRAINT "Social_fotterId_fkey" FOREIGN KEY ("fotterId") REFERENCES "fotter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TermsItem" ADD CONSTRAINT "TermsItem_sectionId_fkey" FOREIGN KEY ("sectionId") REFERENCES "TermsSection"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seo" ADD CONSTRAINT "Seo_blogId_fkey" FOREIGN KEY ("blogId") REFERENCES "Blog"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seo" ADD CONSTRAINT "Seo_legalServiceId_fkey" FOREIGN KEY ("legalServiceId") REFERENCES "legalServices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Seo" ADD CONSTRAINT "Seo_consultingServiceId_fkey" FOREIGN KEY ("consultingServiceId") REFERENCES "consultingServices"("id") ON DELETE SET NULL ON UPDATE CASCADE;
