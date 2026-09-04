const prisma = require("../config");
const { generateSeoData } = require("../utils/seoGenerator");

/**
 * Get SEO metadata by identifier (static pageName or entity slug).
 */
const getSeoMetadata = async (req, res) => {
    try {
        const { identifier } = req.params;
        if (!identifier) {
            return res.status(400).json({
                success: false,
                message: "Identifier parameter is required."
            });
        }

        if (identifier === "global" || identifier === "site") {
            const globalSeoRecord = await prisma.seo.findFirst({
                where: { pageName: "global" }
            });

            if (globalSeoRecord) {
                return res.status(200).json({
                    success: true,
                    data: globalSeoRecord
                });
            }
        }

        // 1. Check if it's a static page name (e.g. home, about, blogs, etc.)
        const seoRecord = await prisma.seo.findUnique({
            where: { pageName: identifier }
        });

        if (seoRecord) {
            return res.status(200).json({
                success: true,
                data: seoRecord
            });
        }

        // 2. Check in Blog model by slug
        const blogRecord = await prisma.blog.findUnique({
            where: { slug: identifier },
            include: { seo: true }
        });

        if (blogRecord && blogRecord.seo) {
            return res.status(200).json({
                success: true,
                data: blogRecord.seo
            });
        }

        // 3. Check in legalServices model by slug
        const legalServiceRecord = await prisma.legalServices.findUnique({
            where: { slug: identifier },
            include: { seo: true }
        });

        if (legalServiceRecord && legalServiceRecord.seo) {
            return res.status(200).json({
                success: true,
                data: legalServiceRecord.seo
            });
        }

        // 4. Check in consultingServices model by slug
        const consultingServiceRecord = await prisma.consultingServices.findUnique({
            where: { slug: identifier },
            include: { seo: true }
        });

        if (consultingServiceRecord && consultingServiceRecord.seo) {
            return res.status(200).json({
                success: true,
                data: consultingServiceRecord.seo
            });
        }

        // 5. Check in consultingServicesCategory model by slug
        const consultingCategoryRecord = await prisma.consultingServicesCategory.findUnique({
            where: { slug: identifier },
            include: { seo: true }
        });

        if (consultingCategoryRecord && consultingCategoryRecord.seo) {
            return res.status(200).json({
                success: true,
                data: consultingCategoryRecord.seo
            });
        }

        // 6. Check in offers model by slug
        const offerRecord = await prisma.offers.findUnique({
            where: { slug: identifier },
            include: { seo: true }
        });

        if (offerRecord && offerRecord.seo) {
            return res.status(200).json({
                success: true,
                data: offerRecord.seo
            });
        }

        // If not found anywhere
        return res.status(404).json({
            success: false,
            message: `SEO metadata not found for identifier: ${identifier}`
        });

    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

/**
 * Retrieve all SEO metadata for admin management.
 */
const getAdminSeoAll = async (req, res) => {
    try {
        const pageSeos = await prisma.seo.findMany({
            where: { NOT: { pageName: null } }
        });

        const staticPages = [
            { pageName: "global", displayNameAr: "الإعدادات العامة للموقع", displayNameEn: "Global Site Settings" },
            { pageName: "home", displayNameAr: "الصفحة الرئيسية", displayNameEn: "Home Page" },
            { pageName: "about", displayNameAr: "من نحن", displayNameEn: "About Us" },
            { pageName: "blog", displayNameAr: "المدونة", displayNameEn: "Blog" },
            { pageName: "legal-services", displayNameAr: "الإقامة المميزة", displayNameEn: "Premium Residency" },
            { pageName: "consulting-services", displayNameAr: "الخدمات الاستشارية", displayNameEn: "Consulting Services" },
            { pageName: "plans", displayNameAr: "باقات الأسعار", displayNameEn: "Pricing Plans" },
            { pageName: "offers", displayNameAr: "العروض والخصومات", displayNameEn: "Offers & Discounts" },
            { pageName: "contact", displayNameAr: "اتصل بنا", displayNameEn: "Contact Us" },
            { pageName: "Conditions", displayNameAr: "الشروط والأحكام", displayNameEn: "Terms & Conditions" }
        ];

        const blogs = await prisma.blog.findMany({
            include: { seo: true },
            orderBy: { createdAt: "desc" }
        });

        const legalServices = await prisma.legalServices.findMany({
            include: { seo: true },
            orderBy: { createdAt: "desc" }
        });

        const consultingServices = await prisma.consultingServices.findMany({
            include: { seo: true },
            orderBy: { createdAt: "desc" }
        });

        const consultingCategories = await prisma.consultingServicesCategory.findMany({
            include: { seo: true },
            orderBy: { createdAt: "desc" }
        });

        const offers = await prisma.offers.findMany({
            include: { seo: true },
            orderBy: { createdAt: "desc" }
        });

        const globalSeo = await prisma.seo.findFirst({
            where: { pageName: "global" }
        });

        res.status(200).json({
            success: true,
            data: {
                pages: staticPages.map(page => {
                    const seo = pageSeos.find(s => s.pageName === page.pageName) || null;
                    return {
                        ...page,
                        seo
                    };
                }),
                blogs,
                legalServices,
                consultingServices,
                consultingCategories,
                offers,
                globalSeo
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

/**
 * Save or update SEO metadata for static pages and dynamic entities.
 */
const saveAdminSeo = async (req, res) => {
    try {
        const {
            pageName,
            blogId,
            legalServiceId,
            consultingServiceId,
            consultingCategoryId,
            offerId,
            titleAr,
            titleEn,
            descriptionAr,
            descriptionEn,
            keywordsAr,
            keywordsEn,
            canonicalUrl,
            ogImage,
            schemaMarkup,
            headCode,
            bodyCode,
            focusKeywordAr,
            focusKeywordEn,
            indexable
        } = req.body;

        // If a file was uploaded (via multer + Cloudinary), use its URL; otherwise keep the URL string
        const resolvedOgImage = req.imgUrl || ogImage || "";

        const data = {
            titleAr: titleAr || "",
            titleEn: titleEn || "",
            descriptionAr: descriptionAr || "",
            descriptionEn: descriptionEn || "",
            keywordsAr: keywordsAr || "",
            keywordsEn: keywordsEn || "",
            canonicalUrl: canonicalUrl || "",
            ogImage: resolvedOgImage,
            schemaMarkup: schemaMarkup || "",
            headCode: headCode || "",
            bodyCode: bodyCode || "",
            focusKeywordAr: focusKeywordAr || "",
            focusKeywordEn: focusKeywordEn || "",
            indexable: indexable !== undefined ? (indexable === true || indexable === "true") : true
        };

        let result;

        if (pageName === "global") {
            result = await prisma.seo.upsert({
                where: { pageName: "global" },
                create: { ...data, pageName: "global" },
                update: data
            });
        } else if (pageName) {
            result = await prisma.seo.upsert({
                where: { pageName },
                create: { ...data, pageName },
                update: data
            });
        } else if (blogId) {
            result = await prisma.seo.upsert({
                where: { blogId: Number(blogId) },
                create: { ...data, blogId: Number(blogId) },
                update: data
            });
        } else if (legalServiceId) {
            result = await prisma.seo.upsert({
                where: { legalServiceId: Number(legalServiceId) },
                create: { ...data, legalServiceId: Number(legalServiceId) },
                update: data
            });
        } else if (consultingServiceId) {
            result = await prisma.seo.upsert({
                where: { consultingServiceId: Number(consultingServiceId) },
                create: { ...data, consultingServiceId: Number(consultingServiceId) },
                update: data
            });
        } else if (consultingCategoryId) {
            const category = await prisma.consultingServicesCategory.findUnique({
                where: { id: Number(consultingCategoryId) },
                include: { seo: true }
            });

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Consulting category not found."
                });
            }

            if (category.seoId) {
                result = await prisma.seo.update({
                    where: { id: category.seoId },
                    data
                });
            } else {
                result = await prisma.seo.create({
                    data
                });

                await prisma.consultingServicesCategory.update({
                    where: { id: Number(consultingCategoryId) },
                    data: { seoId: result.id }
                });
            }
        } else if (offerId) {
            result = await prisma.seo.upsert({
                where: { offerId: Number(offerId) },
                create: { ...data, offerId: Number(offerId) },
                update: data
            });
        } else {
            return res.status(400).json({
                success: false,
                message: "Either pageName, blogId, legalServiceId, consultingServiceId, consultingCategoryId, or offerId is required."
            });
        }

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

/**
 * Generate default SEO metadata on-demand.
 */
const generateDefaultSeo = async (req, res) => {
    try {
        const { type, id, pageName } = req.body;

        let titleAr = "", titleEn = "", descAr = "", descEn = "", slug = "", imgUrl = "";

        if (pageName) {
            if (pageName === "home") {
                const header = await prisma.headerHome.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                    imgUrl = header.img;
                }
            } else if (pageName === "about") {
                const header = await prisma.headerAbout.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "blog") {
                const header = await prisma.headerBlogs.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "legal-services") {
                const header = await prisma.headerServices.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "consulting-services") {
                const header = await prisma.headerConsultingServices.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "plans") {
                const plan = await prisma.plans.findFirst();
                if (plan) {
                    titleAr = "باقات الأسعار";
                    titleEn = "Pricing Plans";
                    descAr = plan.descAr;
                    descEn = plan.descEn;
                }
            } else if (pageName === "offers") {
                const header = await prisma.headeroffers.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "contact") {
                const header = await prisma.headercontact.findFirst();
                if (header) {
                    titleAr = header.titleAr;
                    titleEn = header.titleEn;
                    descAr = header.descAr;
                    descEn = header.descEn;
                }
            } else if (pageName === "Conditions") {
                titleAr = "الشروط والأحكام";
                titleEn = "Terms & Conditions";
                descAr = "الشروط والأحكام وسياسة الخصوصية الخاصة بشركة إتمام";
                descEn = "Terms & Conditions and Privacy Policy for Etmam Company";
            }
            
            const seoData = generateSeoData({
                titleAr,
                titleEn,
                descAr,
                descEn,
                type: pageName,
                imgUrl
            });
            return res.status(200).json({ success: true, data: seoData });
        }

        if (!id) {
            return res.status(400).json({ success: false, message: "Either pageName or entity id is required." });
        }

        if (type === "blog") {
            const blog = await prisma.blog.findUnique({ where: { id: Number(id) } });
            if (!blog) return res.status(404).json({ success: false, message: "Blog not found" });
            const seoData = generateSeoData({
                titleAr: blog.titleAr,
                titleEn: blog.titleEn,
                descAr: blog.descAr,
                descEn: blog.descEn,
                slug: blog.slug,
                type: "blog",
                imgUrl: blog.img
            });
            return res.status(200).json({ success: true, data: seoData });
        } else if (type === "legal") {
            const service = await prisma.legalServices.findUnique({ where: { id: Number(id) } });
            if (!service) return res.status(404).json({ success: false, message: "Legal Service not found" });
            const seoData = generateSeoData({
                titleAr: service.titleAr,
                titleEn: service.titleEn,
                descAr: service.descAr,
                descEn: service.descEn,
                slug: service.slug,
                type: "legal",
                imgUrl: service.img || service.icon
            });
            return res.status(200).json({ success: true, data: seoData });
        } else if (type === "consulting") {
            const service = await prisma.consultingServices.findUnique({ where: { id: Number(id) } });
            if (!service) return res.status(404).json({ success: false, message: "Consulting Service not found" });
            const seoData = generateSeoData({
                titleAr: service.titleAr,
                titleEn: service.titleEn,
                descAr: service.descAr,
                descEn: service.descEn,
                slug: service.slug,
                type: "consulting",
                imgUrl: service.img || service.icon
            });
            return res.status(200).json({ success: true, data: seoData });
        } else if (type === "consultingCategory") {
            const category = await prisma.consultingServicesCategory.findUnique({ where: { id: Number(id) } });
            if (!category) return res.status(404).json({ success: false, message: "Consulting category not found" });
            const seoData = generateSeoData({
                titleAr: category.titleAr,
                titleEn: category.titleEn,
                descAr: category.descAr,
                descEn: category.descEn,
                slug: category.slug,
                type: "consulting-category",
                imgUrl: category.icon
            });
            return res.status(200).json({ success: true, data: seoData });
        } else if (type === "offer") {
            const offer = await prisma.offers.findUnique({ where: { id: Number(id) } });
            if (!offer) return res.status(404).json({ success: false, message: "Offer not found" });
            const seoData = generateSeoData({
                titleAr: offer.titleAr,
                titleEn: offer.titleEn,
                descAr: offer.descAr,
                descEn: offer.descEn,
                slug: offer.slug,
                type: "offer",
                imgUrl: offer.img
            });
            return res.status(200).json({ success: true, data: seoData });
        }

        return res.status(400).json({ success: false, message: "Invalid type specified." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    getSeoMetadata,
    getAdminSeoAll,
    saveAdminSeo,
    generateDefaultSeo
};

