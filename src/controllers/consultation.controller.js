const prisma = require("../config");

const createConsultation = async (req, res) => {
    try {
        const {
            fullName,
            companyName,
            email,
            phone,
            contactMethod,
            preferredTime,
            serviceSlug,
            note
        } = req.body;

        if (!fullName || !email || !phone || !serviceSlug) {
            return res.status(400).json({
                success: false,
                message: "fullName, email, phone, and serviceSlug are required fields."
            });
        }

        const request = await prisma.consultationRequest.create({
            data: {
                fullName,
                companyName,
                email,
                phone,
                contactMethod,
                preferredTime,
                serviceSlug,
                note
            }
        });

        res.status(201).json({
            success: true,
            data: request
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getConsultations = async (req, res) => {
    try {
        const list = await prisma.consultationRequest.findMany({
            orderBy: {
                createdAt: "desc"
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

const updateConsultationStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const allowedStatuses = ["PENDING", "CONTACTED", "COMPLETED", "REJECTED"];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${allowedStatuses.join(", ")}`
            });
        }

        const exist = await prisma.consultationRequest.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Consultation Request not found"
            });
        }

        const updated = await prisma.consultationRequest.update({
            where: { id: Number(id) },
            data: { status }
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

const deleteConsultation = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.consultationRequest.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Consultation Request deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createConsultation,
    getConsultations,
    updateConsultationStatus,
    deleteConsultation
};
