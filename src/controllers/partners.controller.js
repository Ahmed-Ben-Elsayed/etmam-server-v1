const prisma = require("../config");

const createPartnerLogo = async (req, res) => {
    try {
        if (!req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "Image is required"
            });
        }
        const partner = await prisma.partenerLogos.create({
            data: {
                img: req.imgUrl
            }
        });
        res.status(201).json({
            success: true,
            data: partner
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getPartnerLogos = async (req, res) => {
    try {
        const list = await prisma.partenerLogos.findMany({
            orderBy: {
                id: "desc"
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

const deletePartnerLogo = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.partenerLogos.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Partner logo deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createPartnerLogo,
    getPartnerLogos,
    deletePartnerLogo
};
