const prisma = require("../config");

const createPayment = async (req, res) => {
    try {
        if (!req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "Image is required"
            });
        }
        const payment = await prisma.payments.create({
            data: {
                img: req.imgUrl
            }
        });
        res.status(201).json({
            success: true,
            data: payment
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getPayments = async (req, res) => {
    try {
        const list = await prisma.payments.findMany({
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

const deletePayment = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.payments.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Payment logo deleted successfully"
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    createPayment,
    getPayments,
    deletePayment
};
