const prisma = require("../config");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");


// --- Header About ---
const upsertHeaderAbout = async (req, res) => {
    try {
        const exist = await prisma.headerAbout.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headerAbout.update({
                where: {
                    id: exist.id
                },
                data,
            });
        } else {
            result = await prisma.headerAbout.create({
                data
            });
        }

        // Generate and upsert static SEO for about page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "about" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "about"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "about"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "about" },
            create: {
                ...seoData,
                pageName: "about"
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

const resetHeaderAbout = async (req, res) => {
    try {
        const exist = await prisma.headerAbout.findFirst();
        if (exist) {
            await prisma.headerAbout.delete({
                where: {
                    id: exist.id
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "Header About Reset Successfully",
        });
    } catch (err) {
        res.status(400).json({
            message: "Header About Reset failed",
            error: err.message
        });
    }
};

const getHeaderAbout = async (req, res) => {
    try {
        const data = await prisma.headerAbout.findFirst();
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        });
    }
};


// --- About About ---
const upsertAboutAbout = async (req, res) => {
    try {
        const exist = await prisma.aboutAbout.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            counter: Number(req.body.counter),
        };
        let result;

        if (exist) {
            result = await prisma.aboutAbout.update({
                where: {
                    id: exist.id
                },
                data,
            });
        } else {
            result = await prisma.aboutAbout.create({
                data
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

const resetAboutAbout = async (req, res) => {
    try {
        const exist = await prisma.aboutAbout.findFirst();
        if (exist) {
            await prisma.aboutAbout.delete({
                where: {
                    id: exist.id
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "About About Reset Successfully",
        });
    } catch (err) {
        res.status(400).json({
            message: "About About Reset failed",
            error: err.message
        });
    }
};

const getAboutAbout = async (req, res) => {
    try {
        const data = await prisma.aboutAbout.findFirst();
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        });
    }
};


// --- Vision Mission ---
const upsertVisionMission = async (req, res) => {
    try {
        const exist = await prisma.visionMission.findFirst();
        const data = {
            visionTitleAr: req.body.visionTitleAr,
            visionTitleEn: req.body.visionTitleEn,
            visionDescAr: req.body.visionDescAr,
            visionDescEn: req.body.visionDescEn,
            missionTitleAr: req.body.missionTitleAr,
            missionTitleEn: req.body.missionTitleEn,
            missionDescAr: req.body.missionDescAr,
            missionDescEn: req.body.missionDescEn,
        };

        if (req.visionImgUrl) {
            data.visionImg = req.visionImgUrl;
        }
        if (req.missionImgUrl) {
            data.missionImg = req.missionImgUrl;
        }

        let result;
        if (exist) {
            // If updating, only update image if new one is uploaded, otherwise keep existing
            result = await prisma.visionMission.update({
                where: {
                    id: exist.id
                },
                data,
            });
        } else {
            // If creating, images are required unless we set defaults or allow optional
            data.visionImg = req.visionImgUrl || "";
            data.missionImg = req.missionImgUrl || "";
            result = await prisma.visionMission.create({
                data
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

const resetVisionMission = async (req, res) => {
    try {
        const exist = await prisma.visionMission.findFirst();
        if (exist) {
            await prisma.visionMission.delete({
                where: {
                    id: exist.id
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "Vision & Mission Reset Successfully",
        });
    } catch (err) {
        res.status(400).json({
            message: "Vision & Mission Reset failed",
            error: err.message
        });
    }
};

const getVisionMission = async (req, res) => {
    try {
        const data = await prisma.visionMission.findFirst();
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        });
    }
};


// --- About Ads ---
const upsertAboutAds = async (req, res) => {
    try {
        const exist = await prisma.aboutAds.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.aboutAds.update({
                where: {
                    id: exist.id
                },
                data,
            });
        } else {
            result = await prisma.aboutAds.create({
                data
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

const resetAboutAds = async (req, res) => {
    try {
        const exist = await prisma.aboutAds.findFirst();
        if (exist) {
            await prisma.aboutAds.delete({
                where: {
                    id: exist.id
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "About Ads Reset Successfully",
        });
    } catch (err) {
        res.status(400).json({
            message: "About Ads Reset failed",
            error: err.message
        });
    }
};

const getAboutAds = async (req, res) => {
    try {
        const data = await prisma.aboutAds.findFirst({
            include: {
                features: true
            }
        });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        });
    }
};


// --- About Ads Features ---
const addAboutAdsFeatures = async (req, res) => {
    try {
        const aboutAds = await prisma.aboutAds.findFirst();
        if (!aboutAds) {
            return res.status(404).json({
                success: false,
                message: "About Ads section not found",
            });
        }
        const {
            count,
            titleAr,
            titleEn,
        } = req.body;

        const data = {
            count: Number(count),
            titleAr,
            titleEn,
            aboutAdsId: Number(aboutAds.id),
        };

        const feature = await prisma.aboutAdsFeatures.create({
            data,
        });

        res.status(201).json({
            success: true,
            data: feature,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getAboutAdsFeatures = async (req, res) => {
    try {
        const features = await prisma.aboutAdsFeatures.findMany({
            orderBy: {
                id: "asc",
            },
            include: {
                aboutAds: true,
            },
        });

        res.status(200).json({
            success: true,
            data: features,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const updateAboutAdsFeature = async (req, res) => {
    try {
        const exist = await prisma.aboutAdsFeatures.findUnique({
            where: {
                id: Number(req.params.id),
            },
        });

        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Feature not found",
            });
        }
        const { count, titleAr, titleEn } = req.body;
        const data = {};
        if (count !== undefined) data.count = Number(count);
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;

        const feature = await prisma.aboutAdsFeatures.update({
            where: {
                id: Number(req.params.id),
            },
            data,
        });

        res.status(200).json({
            success: true,
            data: feature,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const deleteAboutAdsFeature = async (req, res) => {
    try {
        await prisma.aboutAdsFeatures.delete({
            where: {
                id: Number(req.params.id),
            },
        });

        res.status(200).json({
            success: true,
            message: "Feature deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Why Choice ---
const upsertWhyChoice = async (req, res) => {
    try {
        let exist = await prisma.whychoice.findFirst();
        if (!exist) {
            exist = await prisma.whychoice.create({
                data: {}
            });
        }
        res.status(200).json({
            success: true,
            data: exist
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const resetWhyChoice = async (req, res) => {
    try {
        const exist = await prisma.whychoice.findFirst();
        if (exist) {
            await prisma.whychoice.delete({
                where: {
                    id: exist.id
                }
            });
        }
        res.status(200).json({
            success: true,
            message: "Why Choice Reset Successfully",
        });
    } catch (err) {
        res.status(400).json({
            message: "Why Choice Reset failed",
            error: err.message
        });
    }
};

const getWhyChoice = async (req, res) => {
    try {
        const data = await prisma.whychoice.findFirst({
            include: {
                features: true
            }
        });
        res.status(200).json({
            success: true,
            data,
        });
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        });
    }
};


// --- Why Choice Features ---
const addWhyChoiceFeature = async (req, res) => {
    try {
        let whychoice = await prisma.whychoice.findFirst();
        if (!whychoice) {
            whychoice = await prisma.whychoice.create({
                data: {}
            });
        }
        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
        } = req.body;

        const data = {
            titleAr,
            titleEn,
            descAr,
            descEn,
            whychoiceId: Number(whychoice.id),
            icon: req.imgUrl || "",
        };

        const feature = await prisma.whychoiceFeatures.create({
            data,
        });

        res.status(201).json({
            success: true,
            data: feature,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getWhyChoiceFeatures = async (req, res) => {
    try {
        const features = await prisma.whychoiceFeatures.findMany({
            orderBy: {
                id: "asc",
            },
            include: {
                whychoice: true,
            },
        });

        res.status(200).json({
            success: true,
            data: features,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const updateWhyChoiceFeature = async (req, res) => {
    try {
        const exist = await prisma.whychoiceFeatures.findUnique({
            where: {
                id: Number(req.params.id),
            },
        });

        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Feature not found",
            });
        }
        const { titleAr, titleEn, descAr, descEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;

        if (req.imgUrl) {
            data.icon = req.imgUrl;
        }

        const feature = await prisma.whychoiceFeatures.update({
            where: {
                id: Number(req.params.id),
            },
            data,
        });

        res.status(200).json({
            success: true,
            data: feature,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const deleteWhyChoiceFeature = async (req, res) => {
    try {
        await prisma.whychoiceFeatures.delete({
            where: {
                id: Number(req.params.id),
            },
        });

        res.status(200).json({
            success: true,
            message: "Feature deleted successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

const getAboutPage = async (req, res) => {
    try {
        const header = await prisma.headerAbout.findFirst();
        const about = await prisma.aboutAbout.findFirst();
        const vision = await prisma.visionMission.findFirst();
        const ads = await prisma.aboutAds.findFirst({
            include: {
                features: {
                    orderBy: {
                        id: "asc"
                    }
                }
            }
        });
        const whyChoice = await prisma.whychoice.findFirst({
            include: {
                features: {
                    orderBy: {
                        id: "asc"
                    }
                }
            }
        });

        res.status(200).json({
            success: true,
            data: {
                header,
                about,
                vision,
                ads,
                whyChoice
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    upsertHeaderAbout,
    resetHeaderAbout,
    getHeaderAbout,

    upsertAboutAbout,
    resetAboutAbout,
    getAboutAbout,

    upsertVisionMission,
    resetVisionMission,
    getVisionMission,

    upsertAboutAds,
    resetAboutAds,
    getAboutAds,

    addAboutAdsFeatures,
    getAboutAdsFeatures,
    updateAboutAdsFeature,
    deleteAboutAdsFeature,

    upsertWhyChoice,
    resetWhyChoice,
    getWhyChoice,

    addWhyChoiceFeature,
    getWhyChoiceFeatures,
    updateWhyChoiceFeature,
    deleteWhyChoiceFeature,

    getAboutPage,
};
