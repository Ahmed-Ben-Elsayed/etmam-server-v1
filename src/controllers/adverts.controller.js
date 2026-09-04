const prisma = require("../config");

const createAdvert = async (req, res) => {
    try {
        const { titleAr, titleEn } = req.body;
        if (!req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "Image is required"
            });
        }
        const advert = await prisma.advertsMent.create({
            data: {
                titleAr,
                titleEn,
                img: req.imgUrl
            }
        });
        res.status(201).json({
            success: true,
            data: advert
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getAdverts = async (req, res) => {
    try {
        const adverts = await prisma.advertsMent.findMany({
            orderBy: {
                id: "desc"
            }
        });
        res.status(200).json({
            success: true,
            data: adverts
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const updateAdvert = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.advertsMent.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Advert not found"
            });
        }

        const { titleAr, titleEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (req.imgUrl) data.img = req.imgUrl;

        const updated = await prisma.advertsMent.update({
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

const deleteAdvert = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.advertsMent.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Advert deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createAdvert,
    getAdverts,
    updateAdvert,
    deleteAdvert
};
