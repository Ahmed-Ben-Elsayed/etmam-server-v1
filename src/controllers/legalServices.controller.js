const prisma = require("../config");
const slugify = require("slugify");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");

// --- Header Legal Services ---
const upsertHeaderServices = async (req, res) => {
    try {
        const exist = await prisma.headerServices.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headerServices.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.headerServices.create({
                data,
            });
        }

        const existSeo = await prisma.seo.findUnique({ where: { pageName: "legal-services" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "legal-services"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "legal-services"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "legal-services" },
            create: {
                ...seoData,
                pageName: "legal-services"
            },
            update: seoData
        });

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getHeaderServices = async (req, res) => {
    try {
        const data = await prisma.headerServices.findFirst();
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const resetHeaderServices = async (req, res) => {
    try {
        const exist = await prisma.headerServices.findFirst();
        if (exist) {
            await prisma.headerServices.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Header Legal Services Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getLegalServicesPage = async (req, res) => {
    try {
        const header = await prisma.headerServices.findFirst();
        const services = await prisma.legalServices.findMany({
            where: { isPublished: true },
            include: {
                features: true,
                conditions: true,
                Questions: {
                    orderBy: {
                        sortOrder: "asc"
                    }
                },
                seo: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        res.status(200).json({
            success: true,
            data: {
                header,
                services
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

// ==========================================
// --- Legal Services CRUD ---
// ==========================================
const createLegalService = async (req, res) => {
    try {
        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            price,
            time,
            isPublished
        } = req.body;

        if (!titleAr || !titleEn || !descAr || !descEn || !price || !time) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, descEn, price, and time are required fields."
            });
        }
        if (!req.iconUrl) {
            return res.status(400).json({ success: false, message: "Icon image is required." });
        }

        const slug = slugify(titleEn || titleAr, { lower: true, strict: true }) || Date.now().toString();

        const seoData = generateSeoData({
            titleAr,
            titleEn,
            descAr,
            descEn,
            slug,
            type: "legal",
            imgUrl: req.imgUrl || req.iconUrl
        });

        const service = await prisma.legalServices.create({
            data: {
                titleAr,
                titleEn,
                descAr,
                descEn,
                price,
                time,
                slug,
                icon: req.iconUrl,
                img: req.imgUrl || null,
                isPublished: isPublished !== undefined ? (isPublished === "true" || isPublished === true) : true,
                seo: {
                    create: seoData
                }
            },
            include: {
                seo: true
            }
        });

        res.status(201).json({ success: true, data: service });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getLegalServices = async (req, res) => {
    try {
        const list = await prisma.legalServices.findMany({
            include: {
                features: true,
                conditions: true,
                Questions: {
                    orderBy: { sortOrder: "asc" }
                },
                seo: true
            },
            orderBy: { createdAt: "desc" }
        });
        res.status(200).json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getLegalServiceBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const service = await prisma.legalServices.findUnique({
            where: { slug },
            include: {
                features: true,
                conditions: true,
                Questions: {
                    orderBy: { sortOrder: "asc" }
                },
                seo: true
            }
        });
        if (!service) {
            return res.status(404).json({ success: false, message: "Legal Service not found." });
        }
        res.status(200).json({ success: true, data: service });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateLegalService = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.legalServices.findUnique({
            where: { id: Number(id) },
            include: { seo: true }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Legal Service not found." });
        }

        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            price,
            time,
            isPublished
        } = req.body;

        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (price) data.price = price;
        if (time) data.time = time;
        if (isPublished !== undefined) {
            data.isPublished = isPublished === "true" || isPublished === true;
        }
        if (req.iconUrl) data.icon = req.iconUrl;
        if (req.imgUrl) data.img = req.imgUrl;

        let updatedSlug = exist.slug;
        if (titleEn) {
            updatedSlug = slugify(titleEn, { lower: true, strict: true }) || exist.slug;
            data.slug = updatedSlug;
        } else if (titleAr && !exist.titleEn) {
            updatedSlug = slugify(titleAr, { lower: true, strict: true }) || exist.slug;
            data.slug = updatedSlug;
        }

        const oldAutoSeo = generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            slug: exist.slug,
            type: "legal",
            imgUrl: exist.img || exist.icon
        });

        const newAutoSeo = generateSeoData({
            titleAr: titleAr || exist.titleAr,
            titleEn: titleEn || exist.titleEn,
            descAr: descAr || exist.descAr,
            descEn: descEn || exist.descEn,
            slug: updatedSlug,
            type: "legal",
            imgUrl: req.imgUrl || req.iconUrl || exist.img || exist.icon
        });

        const seoData = mergeSeoData(exist.seo, newAutoSeo, oldAutoSeo);

        const updated = await prisma.legalServices.update({
            where: { id: Number(id) },
            data: {
                ...data,
                seo: {
                    upsert: {
                        create: seoData,
                        update: seoData
                    }
                }
            },
            include: {
                seo: true
            }
        });

        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteLegalService = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.legalServices.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Legal Service not found." });
        }

        await prisma.seo.deleteMany({ where: { legalServiceId: Number(id) } });
        await prisma.legalServicesFeatures.deleteMany({ where: { legalServicesId: Number(id) } });
        await prisma.legalServicesconditions.deleteMany({ where: { legalServicesId: Number(id) } });
        await prisma.legalServicesQuestions.deleteMany({ where: { legalServicesId: Number(id) } });

        await prisma.legalServices.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ success: true, message: "Legal Service and all its relations deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Legal Services Features CRUD ---
const addLegalServiceFeature = async (req, res) => {
    try {
        const { titleAr, titleEn, descAr, descEn, legalServicesId } = req.body;
        if (!titleAr || !titleEn || !descAr || !descEn || !legalServicesId) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, descEn, and legalServicesId are required."
            });
        }
        if (!req.imgUrl) {
            return res.status(400).json({ success: false, message: "Feature icon image is required." });
        }

        const feature = await prisma.legalServicesFeatures.create({
            data: {
                titleAr,
                titleEn,
                descAr,
                descEn,
                icon: req.imgUrl,
                legalServicesId: Number(legalServicesId)
            }
        });
        res.status(201).json({ success: true, data: feature });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateLegalServiceFeature = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.legalServicesFeatures.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Feature not found." });
        }

        const { titleAr, titleEn, descAr, descEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (req.imgUrl) data.icon = req.imgUrl;

        const updated = await prisma.legalServicesFeatures.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteLegalServiceFeature = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.legalServicesFeatures.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Feature deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Legal Services Conditions CRUD ---
const addLegalServiceCondition = async (req, res) => {
    try {
        const { lineAr, lineEn, legalServicesId } = req.body;
        if (!lineAr || !lineEn || !legalServicesId) {
            return res.status(400).json({
                success: false,
                message: "lineAr, lineEn, and legalServicesId are required."
            });
        }

        const condition = await prisma.legalServicesconditions.create({
            data: {
                lineAr,
                lineEn,
                legalServicesId: Number(legalServicesId)
            }
        });
        res.status(201).json({ success: true, data: condition });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateLegalServiceCondition = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.legalServicesconditions.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Condition not found." });
        }

        const { lineAr, lineEn } = req.body;
        const data = {};
        if (lineAr) data.lineAr = lineAr;
        if (lineEn) data.lineEn = lineEn;

        const updated = await prisma.legalServicesconditions.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteLegalServiceCondition = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.legalServicesconditions.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Condition deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Legal Services Questions CRUD ---
const addLegalServiceQuestion = async (req, res) => {
    try {
        const { QuestionAr, QuestionEn, answerAr, answerEn, sortOrder, legalServicesId } = req.body;
        if (!QuestionAr || !QuestionEn || !answerAr || !answerEn || !legalServicesId) {
            return res.status(400).json({
                success: false,
                message: "QuestionAr, QuestionEn, answerAr, answerEn, and legalServicesId are required."
            });
        }

        const question = await prisma.legalServicesQuestions.create({
            data: {
                QuestionAr,
                QuestionEn,
                answerAr,
                answerEn,
                sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
                legalServicesId: Number(legalServicesId)
            }
        });
        res.status(201).json({ success: true, data: question });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateLegalServiceQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.legalServicesQuestions.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Question not found." });
        }

        const { QuestionAr, QuestionEn, answerAr, answerEn, sortOrder } = req.body;
        const data = {};
        if (QuestionAr) data.QuestionAr = QuestionAr;
        if (QuestionEn) data.QuestionEn = QuestionEn;
        if (answerAr) data.answerAr = answerAr;
        if (answerEn) data.answerEn = answerEn;
        if (sortOrder !== undefined) data.sortOrder = Number(sortOrder);

        const updated = await prisma.legalServicesQuestions.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteLegalServiceQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.legalServicesQuestions.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Question deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    upsertHeaderServices,
    getHeaderServices,
    resetHeaderServices,
    getLegalServicesPage,
    createLegalService,
    getLegalServices,
    getLegalServiceBySlug,
    updateLegalService,
    deleteLegalService,
    addLegalServiceFeature,
    updateLegalServiceFeature,
    deleteLegalServiceFeature,
    addLegalServiceCondition,
    updateLegalServiceCondition,
    deleteLegalServiceCondition,
    addLegalServiceQuestion,
    updateLegalServiceQuestion,
    deleteLegalServiceQuestion,
};
