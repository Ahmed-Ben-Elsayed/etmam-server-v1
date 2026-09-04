const prisma = require("../config");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");


// --- Plans ---
const createPlan = async (req, res) => {
    try {
        const { monthlyprice, yearlyprice, descAr, descEn, tagAr, tagEn } = req.body;
        const plan = await prisma.plans.create({
            data: {
                monthlyprice: Number(monthlyprice),
                yearlyprice: Number(yearlyprice),
                descAr,
                descEn,
                tagAr,
                tagEn
            }
        });

        // Generate and upsert static SEO for plans page
        const seoData = generateSeoData({
            titleAr: "باقات الأسعار",
            titleEn: "Pricing Plans",
            descAr: descAr || "باقات وأسعار خدمات الإقامة المميزة والاستشارات",
            descEn: descEn || "Pricing plans for legal and consulting services",
            type: "plans"
        });

        await prisma.seo.upsert({
            where: { pageName: "plans" },
            create: {
                ...seoData,
                pageName: "plans"
            },
            update: seoData
        });

        res.status(201).json({
            success: true,
            data: plan
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getPlans = async (req, res) => {
    try {
        const plans = await prisma.plans.findMany({
            include: {
                features: true
            },
            orderBy: {
                id: "asc"
            }
        });
        res.status(200).json({
            success: true,
            data: plans
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updatePlan = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.plans.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Plan not found"
            });
        }

        const { monthlyprice, yearlyprice, descAr, descEn, tagAr, tagEn } = req.body;
        const data = {};
        if (monthlyprice !== undefined) data.monthlyprice = Number(monthlyprice);
        if (yearlyprice !== undefined) data.yearlyprice = Number(yearlyprice);
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (tagAr) data.tagAr = tagAr;
        if (tagEn) data.tagEn = tagEn;

        const updated = await prisma.plans.update({
            where: { id: Number(id) },
            data
        });

        // Generate and upsert static SEO for plans page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "plans" } });
        const oldAutoSeo = generateSeoData({
            titleAr: "باقات الأسعار",
            titleEn: "Pricing Plans",
            descAr: exist.descAr || "باقات وأسعار خدمات الإقامة المميزة والاستشارات",
            descEn: exist.descEn || "Pricing plans for legal and consulting services",
            type: "plans"
        });
        const newAutoSeo = generateSeoData({
            titleAr: "باقات الأسعار",
            titleEn: "Pricing Plans",
            descAr: descAr || exist.descAr || "باقات وأسعار خدمات الإقامة المميزة والاستشارات",
            descEn: descEn || exist.descEn || "Pricing plans for legal and consulting services",
            type: "plans"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "plans" },
            create: {
                ...seoData,
                pageName: "plans"
            },
            update: seoData
        });

        res.status(200).json({
            success: true,
            data: updated
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const deletePlan = async (req, res) => {
    try {
        const { id } = req.params;
        // In schema.prisma, PlansFeatures has: plans Plans @relation(fields: [plansId], references: [id])
        // Since there is no onDelete: Cascade, we should delete the features of this plan first, or verify if it works.
        // Let's delete features of this plan first to avoid foreign key violations.
        await prisma.plansFeatures.deleteMany({
            where: { plansId: Number(id) }
        });

        await prisma.plans.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({
            success: true,
            message: "Plan and its features deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// --- Plans Features ---
const addPlanFeature = async (req, res) => {
    try {
        const { titleAr, titleEn, plansId } = req.body;
        const plan = await prisma.plans.findUnique({
            where: { id: Number(plansId) }
        });
        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Associated Plan not found"
            });
        }

        const feature = await prisma.plansFeatures.create({
            data: {
                titleAr,
                titleEn,
                plansId: Number(plansId)
            }
        });

        res.status(201).json({
            success: true,
            data: feature
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updatePlanFeature = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.plansFeatures.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Feature not found"
            });
        }

        const { titleAr, titleEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;

        const updated = await prisma.plansFeatures.update({
            where: { id: Number(id) },
            data
        });

        res.status(200).json({
            success: true,
            data: updated
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const deletePlanFeature = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.plansFeatures.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Feature deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createPlan,
    getPlans,
    updatePlan,
    deletePlan,
    addPlanFeature,
    updatePlanFeature,
    deletePlanFeature
};
