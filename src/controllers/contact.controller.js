const prisma = require("../config");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");


// --- Header Contact ---
const upsertHeaderContact = async (req, res) => {
    try {
        const exist = await prisma.headercontact.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headercontact.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.headercontact.create({
                data,
            });
        }

        // Generate and upsert static SEO for contact page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "contact" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "contact"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "contact"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "contact" },
            create: {
                ...seoData,
                pageName: "contact"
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

const getHeaderContact = async (req, res) => {
    try {
        const data = await prisma.headercontact.findFirst();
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

const resetHeaderContact = async (req, res) => {
    try {
        const exist = await prisma.headercontact.findFirst();
        if (exist) {
            await prisma.headercontact.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Header Contact Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Contact Info ---
const upsertContactInfo = async (req, res) => {
    try {
        const exist = await prisma.contactInfo.findFirst();
        const data = {
            whatsApp: req.body.whatsApp,
            phone: req.body.phone,
            email: req.body.email,
            location: req.body.location,
        };
        let result;

        if (exist) {
            result = await prisma.contactInfo.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.contactInfo.create({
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

const getContactInfo = async (req, res) => {
    try {
        const data = await prisma.contactInfo.findFirst();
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

const resetContactInfo = async (req, res) => {
    try {
        const exist = await prisma.contactInfo.findFirst();
        if (exist) {
            await prisma.contactInfo.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Contact Info Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Contact Form Messages ---
const submitContactForm = async (req, res) => {
    try {
        const { name, email, topic, message } = req.body;
        if (!name || !email || !topic || !message) {
            return res.status(400).json({
                success: false,
                message: "name, email, topic, and message are required fields."
            });
        }

        const data = await prisma.contactForm.create({
            data: {
                name,
                email,
                topic,
                message,
            },
        });

        res.status(201).json({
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

const getContactMessages = async (req, res) => {
    try {
        const list = await prisma.contactForm.findMany({
            orderBy: {
                createdAt: "desc",
            },
        });
        res.status(200).json({
            success: true,
            data: list,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const updateContactMessageStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["READ", "UNREAD"];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${allowedStatuses.join(", ")}`,
            });
        }

        const exist = await prisma.contactForm.findUnique({
            where: { id: Number(id) },
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        const updated = await prisma.contactForm.update({
            where: { id: Number(id) },
            data: { status },
        });

        res.status(200).json({
            success: true,
            data: updated,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const deleteContactMessage = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.contactForm.delete({
            where: { id: Number(id) },
        });
        res.status(200).json({
            success: true,
            message: "Message deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

module.exports = {
    upsertHeaderContact,
    getHeaderContact,
    resetHeaderContact,

    upsertContactInfo,
    getContactInfo,
    resetContactInfo,

    submitContactForm,
    getContactMessages,
    updateContactMessageStatus,
    deleteContactMessage,
};
