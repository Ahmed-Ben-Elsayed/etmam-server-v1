const prisma = require("../config");

// --- Terms Section ---
const createTermsSection = async (req, res) => {
    try {
        const { titleAr, titleEn, order } = req.body;
        if (!titleAr || !titleEn) {
            return res.status(400).json({
                success: false,
                message: "titleAr and titleEn are required."
            });
        }
        const section = await prisma.termsSection.create({
            data: {
                titleAr,
                titleEn,
                order: order !== undefined ? Number(order) : 0
            }
        });
        res.status(201).json({
            success: true,
            data: section
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getTermsSections = async (req, res) => {
    try {
        const list = await prisma.termsSection.findMany({
            include: {
                items: {
                    orderBy: {
                        id: "asc"
                    }
                }
            },
            orderBy: {
                order: "asc"
            }
        });
        res.status(200).json({
            success: true,
            data: list
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updateTermsSection = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.termsSection.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Terms Section not found"
            });
        }

        const { titleAr, titleEn, order } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (order !== undefined) data.order = Number(order);

        const updated = await prisma.termsSection.update({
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

const deleteTermsSection = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.termsSection.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Terms Section deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};


// --- Terms Item ---
const addTermsItem = async (req, res) => {
    try {
        const { contentAr, contentEn, sectionId } = req.body;
        if (!contentAr || !contentEn || !sectionId) {
            return res.status(400).json({
                success: false,
                message: "contentAr, contentEn, and sectionId are required."
            });
        }

        const section = await prisma.termsSection.findUnique({
            where: { id: Number(sectionId) }
        });
        if (!section) {
            return res.status(404).json({
                success: false,
                message: "Associated Terms Section not found"
            });
        }

        const item = await prisma.termsItem.create({
            data: {
                contentAr,
                contentEn,
                sectionId: Number(sectionId)
            }
        });

        res.status(201).json({
            success: true,
            data: item
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updateTermsItem = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.termsItem.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Terms Item not found"
            });
        }

        const { contentAr, contentEn } = req.body;
        const data = {};
        if (contentAr) data.contentAr = contentAr;
        if (contentEn) data.contentEn = contentEn;

        const updated = await prisma.termsItem.update({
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

const deleteTermsItem = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.termsItem.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Terms Item deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createTermsSection,
    getTermsSections,
    updateTermsSection,
    deleteTermsSection,

    addTermsItem,
    updateTermsItem,
    deleteTermsItem
};
