const prisma = require("../config");

// --- Footer Base ---
const upsertFooter = async (req, res) => {
    try {
        const exist = await prisma.fotter.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
        };
        if (req.imgUrl) {
            data.logo = req.imgUrl;
        }

        let result;
        if (exist) {
            result = await prisma.fotter.update({
                where: { id: exist.id },
                data,
            });
        } else {
            data.logo = req.imgUrl || "";
            result = await prisma.fotter.create({
                data,
            });
        }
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

const getFooter = async (req, res) => {
    try {
        const data = await prisma.fotter.findFirst({
            include: {
                FastLink: true,
                socials: true
            }
        });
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

const resetFooter = async (req, res) => {
    try {
        const exist = await prisma.fotter.findFirst();
        if (exist) {
            // Delete fast links and socials related to this footer first
            await prisma.fastLink.deleteMany({
                where: { fotterId: exist.id }
            });
            await prisma.social.deleteMany({
                where: { fotterId: exist.id }
            });

            await prisma.fotter.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Footer Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Fast Links ---
const addFastLink = async (req, res) => {
    try {
        let footer = await prisma.fotter.findFirst();
        if (!footer) {
            footer = await prisma.fotter.create({
                data: {
                    logo: "",
                    titleAr: "",
                    titleEn: ""
                }
            });
        }
        const { titleAr, titleEn, url } = req.body;
        if (!titleAr || !titleEn || !url) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, and url are required."
            });
        }

        const link = await prisma.fastLink.create({
            data: {
                titleAr,
                titleEn,
                url,
                fotterId: footer.id
            }
        });

        res.status(201).json({
            success: true,
            data: link
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const updateFastLink = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.fastLink.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Fast Link not found"
            });
        }

        const { titleAr, titleEn, url } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (url) data.url = url;

        const updated = await prisma.fastLink.update({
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
            message: err.message,
        });
    }
};

const deleteFastLink = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.fastLink.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Fast Link deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Social Links ---
const addSocial = async (req, res) => {
    try {
        let footer = await prisma.fotter.findFirst();
        if (!footer) {
            footer = await prisma.fotter.create({
                data: {
                    logo: "",
                    titleAr: "",
                    titleEn: ""
                }
            });
        }
        const { url } = req.body;
        if (!url || !req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "url and icon image are required."
            });
        }

        const social = await prisma.social.create({
            data: {
                url,
                icon: req.imgUrl,
                fotterId: footer.id
            }
        });

        res.status(201).json({
            success: true,
            data: social
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const updateSocial = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.social.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Social link not found"
            });
        }

        const { url } = req.body;
        const data = {};
        if (url) data.url = url;
        if (req.imgUrl) data.icon = req.imgUrl;

        const updated = await prisma.social.update({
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
            message: err.message,
        });
    }
};

const deleteSocial = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.social.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Social link deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

module.exports = {
    upsertFooter,
    getFooter,
    resetFooter,

    addFastLink,
    updateFastLink,
    deleteFastLink,

    addSocial,
    updateSocial,
    deleteSocial
};
