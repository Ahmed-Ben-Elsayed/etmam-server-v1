const prisma = require("../config");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");
const slugify = require("slugify");

const buildOfferSlugBase = (titleEn, titleAr, fallback) => {
    const base = slugify(titleEn || titleAr || fallback || "offer", {
        lower: true,
        strict: true
    });

    return base || slugify(fallback || "offer", { lower: true, strict: true }) || "offer";
};

const buildUniqueOfferSlug = async (titleEn, titleAr, fallback) => {
    const base = buildOfferSlugBase(titleEn, titleAr, fallback);
    let candidate = base;
    let counter = 1;

    while (await prisma.offers.findUnique({
        where: { slug: candidate },
        select: { id: true }
    })) {
        candidate = `${base}-${counter}`;
        counter += 1;
    }

    return candidate;
};

const buildUniqueOfferSlugForOffer = async (titleEn, titleAr, fallback, offerId) => {
    const base = buildOfferSlugBase(titleEn, titleAr, fallback);
    let candidate = base;
    let counter = 1;

    while (true) {
        const existing = await prisma.offers.findUnique({
            where: { slug: candidate },
            select: { id: true }
        });

        if (!existing || existing.id === offerId) {
            return candidate;
        }

        candidate = `${base}-${counter}`;
        counter += 1;
    }
};

const ensureOfferSlug = async (offer) => {
    if (!offer) return offer;
    if (offer.slug && offer.slug !== "undefined") return offer;

    const slug = await buildUniqueOfferSlugForOffer(
        offer.titleEn,
        offer.titleAr,
        `offer-${offer.id}`,
        offer.id
    );

    return prisma.offers.update({
        where: { id: offer.id },
        data: { slug }
    });
};

const ensureOffersSlugs = async (offers) => {
    return Promise.all(offers.map((offer) => ensureOfferSlug(offer)));
};


const createOffer = async (req, res) => {
    try {
        const { titleAr, titleEn, descAr, descEn } = req.body;
        if (!req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "Image is required"
            });
        }
        const slug = await buildUniqueOfferSlug(titleEn, titleAr);
        const offer = await prisma.offers.create({
            data: {
                slug,
                titleAr,
                titleEn,
                descAr,
                descEn,
                img: req.imgUrl
            }
        });
        res.status(201).json({
            success: true,
            data: offer
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getOffers = async (req, res) => {
    try {
        const list = await prisma.offers.findMany({
            orderBy: {
                id: "desc"
            }
        });
        const offersWithSlugs = await ensureOffersSlugs(list);
        res.status(200).json({
            success: true,
            data: offersWithSlugs
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updateOffer = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.offers.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Offer not found"
            });
        }

        const { titleAr, titleEn, descAr, descEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (req.imgUrl) data.img = req.imgUrl;
        if (!exist.slug) {
            data.slug = await buildUniqueOfferSlugForOffer(
                titleEn || exist.titleEn,
                titleAr || exist.titleAr,
                `offer-${exist.id}`,
                exist.id
            );
        }

        const updated = await prisma.offers.update({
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

const deleteOffer = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.offers.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Offer deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// --- Header Offers ---
const upsertHeaderOffers = async (req, res) => {
    try {
        const exist = await prisma.headeroffers.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headeroffers.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.headeroffers.create({
                data,
            });
        }

        // Generate and upsert static SEO for offers page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "offers" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "offers"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "offers"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "offers" },
            create: {
                ...seoData,
                pageName: "offers"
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

const getHeaderOffers = async (req, res) => {
    try {
        const data = await prisma.headeroffers.findFirst();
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

const resetHeaderOffers = async (req, res) => {
    try {
        const exist = await prisma.headeroffers.findFirst();
        if (exist) {
            await prisma.headeroffers.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Header Offers Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

// --- Consolidated Offers Page Endpoint ---
const getOffersPage = async (req, res) => {
    try {
        const header = await prisma.headeroffers.findFirst();
        const list = await prisma.offers.findMany({
            orderBy: {
                id: "desc"
            }
        });
        const offersWithSlugs = await ensureOffersSlugs(list);
        res.status(200).json({
            success: true,
            data: {
                header,
                offers: offersWithSlugs
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getOfferBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        if (!slug || slug === "undefined") {
            return res.status(400).json({
                success: false,
                message: "Offer slug is required."
            });
        }

        let offer = await prisma.offers.findUnique({
            where: { slug },
            include: { seo: true }
        });

        if (!offer) {
            return res.status(404).json({
                success: false,
                message: "Offer not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: offer
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

module.exports = {
    createOffer,
    getOffers,
    updateOffer,
    deleteOffer,

    upsertHeaderOffers,
    getHeaderOffers,
    resetHeaderOffers,
    getOffersPage,
    getOfferBySlug
};
