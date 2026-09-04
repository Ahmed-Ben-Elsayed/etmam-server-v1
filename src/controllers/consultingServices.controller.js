const prisma = require("../config");
const slugify = require("slugify");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");

// --- Header Consulting Services ---
const upsertHeaderConsultingServices = async (req, res) => {
    try {
        const exist = await prisma.headerConsultingServices.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headerConsultingServices.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.headerConsultingServices.create({
                data,
            });
        }

        const existSeo = await prisma.seo.findUnique({ where: { pageName: "consulting-services" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "consulting-services"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "consulting-services"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "consulting-services" },
            create: {
                ...seoData,
                pageName: "consulting-services"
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

const getHeaderConsultingServices = async (req, res) => {
    try {
        const data = await prisma.headerConsultingServices.findFirst();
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

const resetHeaderConsultingServices = async (req, res) => {
    try {
        const exist = await prisma.headerConsultingServices.findFirst();
        if (exist) {
            await prisma.headerConsultingServices.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Header Consulting Services Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getConsultingServicesPage = async (req, res) => {
    try {
        const header = await prisma.headerConsultingServices.findFirst();
        const services = await prisma.consultingServicesCategory.findMany({
            where: { isPublished: true },
            include: {
                services: {
                    where: {
                        isPublished: true
                    },
                    orderBy: {
                        createdAt: "desc"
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
// --- Consulting Services CRUD ---
// ==========================================
const createConsultingService = async (req, res) => {
    try {
        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            price,
            time,
            isPublished,
            consultingServicesCategoryId
        } = req.body;

        if (!titleAr || !titleEn || !descAr || !descEn || !price || !time || !consultingServicesCategoryId) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, descEn, price, time, and consulting Services Category Id are required fields. "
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
            type: "consulting",
            imgUrl: req.imgUrl || req.iconUrl
        });

        const service = await prisma.consultingServices.create({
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
                consultingServicesCategoryId: Number(consultingServicesCategoryId),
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

const getConsultingServices = async (req, res) => {
    try {
        const list = await prisma.consultingServicesCategory.findMany({
            include: {
                services: {
                    include: {
                        features: true,
                        conditions: true,
                        Questions: {
                            orderBy: { sortOrder: "asc" }
                        },
                        seo: true
                    },
                    orderBy: { createdAt: "desc" }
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

const getConsultingServiceBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const service = await prisma.consultingServices.findUnique({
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
            return res.status(404).json({ success: false, message: "Consulting Service not found." });
        }
        res.status(200).json({ success: true, data: service });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateConsultingService = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServices.findUnique({
            where: { id: Number(id) },
            include: { seo: true }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Consulting Service not found." });
        }

        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            price,
            time,
            isPublished,
            consultingServicesCategoryId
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
        if (consultingServicesCategoryId !== undefined) {
            const categoryId = Number(consultingServicesCategoryId);
            if (!categoryId) {
                return res.status(400).json({
                    success: false,
                    message: "consultingServicesCategoryId must be a valid category id."
                });
            }
            data.consultingServicesCategoryId = categoryId;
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
            type: "consulting",
            imgUrl: exist.img || exist.icon
        });

        const newAutoSeo = generateSeoData({
            titleAr: titleAr || exist.titleAr,
            titleEn: titleEn || exist.titleEn,
            descAr: descAr || exist.descAr,
            descEn: descEn || exist.descEn,
            slug: updatedSlug,
            type: "consulting",
            imgUrl: req.imgUrl || req.iconUrl || exist.img || exist.icon
        });

        const seoData = mergeSeoData(exist.seo, newAutoSeo, oldAutoSeo);

        const updated = await prisma.consultingServices.update({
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

const deleteConsultingService = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServices.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Consulting Service not found." });
        }

        await prisma.seo.deleteMany({ where: { consultingServiceId: Number(id) } });
        await prisma.consultingServicesFeatures.deleteMany({ where: { consultingServicesId: Number(id) } });
        await prisma.consultingServicesconditions.deleteMany({ where: { consultingServicesId: Number(id) } });
        await prisma.consultingServicesQuestions.deleteMany({ where: { consultingServicesId: Number(id) } });

        await prisma.consultingServices.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ success: true, message: "Consulting Service and all its relations deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Consulting Services Features CRUD ---
const addConsultingServiceFeature = async (req, res) => {
    try {
        const { titleAr, titleEn, descAr, descEn, consultingServicesId } = req.body;
        if (!titleAr || !titleEn || !descAr || !descEn || !consultingServicesId) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, descEn, and consultingServicesId are required."
            });
        }
        if (!req.imgUrl) {
            return res.status(400).json({ success: false, message: "Feature icon image is required." });
        }

        const feature = await prisma.consultingServicesFeatures.create({
            data: {
                titleAr,
                titleEn,
                descAr,
                descEn,
                icon: req.imgUrl,
                consultingServicesId: Number(consultingServicesId)
            }
        });
        res.status(201).json({ success: true, data: feature });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateConsultingServiceFeature = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServicesFeatures.findUnique({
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

        const updated = await prisma.consultingServicesFeatures.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteConsultingServiceFeature = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.consultingServicesFeatures.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Feature deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Consulting Services Conditions CRUD ---
const addConsultingServiceCondition = async (req, res) => {
    try {
        const { lineAr, lineEn, consultingServicesId } = req.body;
        if (!lineAr || !lineEn || !consultingServicesId) {
            return res.status(400).json({
                success: false,
                message: "lineAr, lineEn, and consultingServicesId are required."
            });
        }

        const condition = await prisma.consultingServicesconditions.create({
            data: {
                lineAr,
                lineEn,
                consultingServicesId: Number(consultingServicesId)
            }
        });
        res.status(201).json({ success: true, data: condition });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateConsultingServiceCondition = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServicesconditions.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Condition not found." });
        }

        const { lineAr, lineEn } = req.body;
        const data = {};
        if (lineAr) data.lineAr = lineAr;
        if (lineEn) data.lineEn = lineEn;

        const updated = await prisma.consultingServicesconditions.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteConsultingServiceCondition = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.consultingServicesconditions.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Condition deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// --- Consulting Services Questions CRUD ---
const addConsultingServiceQuestion = async (req, res) => {
    try {
        const { QuestionAr, QuestionEn, answerAr, answerEn, sortOrder, consultingServicesId } = req.body;
        if (!QuestionAr || !QuestionEn || !answerAr || !answerEn || !consultingServicesId) {
            return res.status(400).json({
                success: false,
                message: "QuestionAr, QuestionEn, answerAr, answerEn, and consultingServicesId are required."
            });
        }

        const question = await prisma.consultingServicesQuestions.create({
            data: {
                QuestionAr,
                QuestionEn,
                answerAr,
                answerEn,
                sortOrder: sortOrder !== undefined ? Number(sortOrder) : 0,
                consultingServicesId: Number(consultingServicesId)
            }
        });
        res.status(201).json({ success: true, data: question });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateConsultingServiceQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServicesQuestions.findUnique({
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

        const updated = await prisma.consultingServicesQuestions.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteConsultingServiceQuestion = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.consultingServicesQuestions.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Question deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const createConsultingCategory = async (req, res) => {
    try {
        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            isPublished
        } = req.body;

        if (!titleAr || !titleEn || !descAr || !descEn) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const iconUrl = req.iconUrl || req.imgUrl;

        if (!iconUrl) {
            return res.status(400).json({
                success: false,
                message: "Icon is required"
            });
        }

        const slug = slugify(titleEn || titleAr, {
            lower: true,
            strict: true
        });

        const seoData = generateSeoData({
            titleAr,
            titleEn,
            descAr,
            descEn,
            slug,
            type: "consulting-category",
            imgUrl: iconUrl
        });

        const category = await prisma.$transaction(async (tx) => {
            const seo = await tx.seo.create({
                data: seoData
            });

            return tx.consultingServicesCategory.create({
                data: {
                    titleAr,
                    titleEn,
                    descAr,
                    descEn,
                    slug,
                    icon: iconUrl,
                    isPublished: isPublished !== undefined ? isPublished === "true" || isPublished === true : true,
                    seoId: seo.id
                },
                include: {
                    seo: true
                }
            });
        });

        res.status(201).json({
            success: true,
            data: category
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getConsultingCategoryBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const category = await prisma.consultingServicesCategory.findUnique({
            where: { slug },
            include: {
                services: {
                    where: {
                        isPublished: true
                    },
                    orderBy: {
                        createdAt: "desc"
                    }
                },
                seo: true
            }
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        res.status(200).json({
            success: true,
            data: category
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updateConsultingCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.consultingServicesCategory.findUnique({
            where: { id: Number(id) },
            include: { seo: true }
        });

        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            isPublished
        } = req.body;

        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (isPublished !== undefined) {
            data.isPublished = isPublished === true || isPublished === "true";
        }
        const iconUrl = req.iconUrl || req.imgUrl;
        if (iconUrl) data.icon = iconUrl;

        let updatedSlug = exist.slug;
        if (titleEn) {
            updatedSlug = slugify(titleEn, { lower: true, strict: true });
            data.slug = updatedSlug;
        } else if (titleAr && !exist.titleEn) {
            updatedSlug = slugify(titleAr, { lower: true, strict: true });
            data.slug = updatedSlug;
        }

        const oldAutoSeo = generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            slug: exist.slug,
            type: "consulting-category",
            imgUrl: exist.icon
        });

        const newAutoSeo = generateSeoData({
            titleAr: titleAr || exist.titleAr,
            titleEn: titleEn || exist.titleEn,
            descAr: descAr || exist.descAr,
            descEn: descEn || exist.descEn,
            slug: updatedSlug,
            type: "consulting-category",
            imgUrl: iconUrl || exist.icon
        });

        const seoData = mergeSeoData(exist.seo, newAutoSeo, oldAutoSeo);

        const updated = await prisma.$transaction(async (tx) => {
            const updatedCategory = await tx.consultingServicesCategory.update({
                where: { id: Number(id) },
                data,
                include: { seo: true }
            });

            if (exist.seoId) {
                const seo = await tx.seo.update({
                    where: { id: exist.seoId },
                    data: seoData
                });

                return {
                    ...updatedCategory,
                    seo
                };
            }

            const seo = await tx.seo.create({
                data: seoData
            });

            return tx.consultingServicesCategory.update({
                where: { id: Number(id) },
                data: { seoId: seo.id },
                include: { seo: true }
            });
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

const deleteConsultingCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await prisma.consultingServicesCategory.findUnique({
            where: { id: Number(id) }
        });

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const servicesCount = await prisma.consultingServices.count({
            where: {
                consultingServicesCategoryId: Number(id)
            }
        });

        if (servicesCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete category because it contains services. Delete or move the services first."
            });
        }

        await prisma.$transaction(async (tx) => {
            await tx.consultingServicesCategory.delete({
                where: { id: Number(id) }
            });

            if (category.seoId) {
                await tx.seo.deleteMany({
                    where: { id: category.seoId }
                });
            }
        });

        res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    upsertHeaderConsultingServices,
    getHeaderConsultingServices,
    resetHeaderConsultingServices,
    getConsultingServicesPage,
    createConsultingService,
    getConsultingServices,
    getConsultingServiceBySlug,
    updateConsultingService,
    deleteConsultingService,
    addConsultingServiceFeature,
    updateConsultingServiceFeature,
    deleteConsultingServiceFeature,
    addConsultingServiceCondition,
    updateConsultingServiceCondition,
    deleteConsultingServiceCondition,
    addConsultingServiceQuestion,
    updateConsultingServiceQuestion,
    deleteConsultingServiceQuestion,
    createConsultingCategory,
    getConsultingCategoryBySlug,
    updateConsultingCategory,
    deleteConsultingCategory,
};
