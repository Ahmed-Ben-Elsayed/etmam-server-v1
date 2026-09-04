const prisma = require("../config");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");


const upsertHeaderHome = async (req, res) => {
    try {
        const exist = await prisma.headerHome.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            contentAr: req.body.contentAr,
            contentEn: req.body.contentEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        if (req.imgUrl) {
            data.img = req.imgUrl
        }
        let result;

        if (exist) {
            result = await prisma.headerHome.update({
                where: {
                    id: exist.id
                },
                data,
            })
        } else {
            result = await prisma.headerHome.create({
                data
            })
        }

        // Generate and upsert static SEO for home page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "home" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "home",
            imgUrl: exist.img
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "home",
            imgUrl: req.imgUrl || (exist ? exist.img : null)
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "home" },
            create: {
                ...seoData,
                pageName: "home"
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
}

const resetHeaderHome = async (req, res) => {
    try {
        const exist = await prisma.headerHome.findFirst();
        if (exist) {
            await prisma.headerHome.delete({
                where: {
                    id: exist.id
                }
            })
        }
        res.status(200).json({
            success: true,
            message: "Header Home Reset Successfully",
        })
    } catch (err) {
        res.status(400).json({
            message: "Header Home Reset faild",
            error: err.message
        })
    }
}

const getHeaderHome = async (req, res) => {
    try {
        const data = await prisma.headerHome.findFirst();
        res.status(200).json({
            success: true,
            data,
        })
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        })
    }
}

const upserthomeAbout = async (req, res) => {
    try {
        const exist = await prisma.aboutHome.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            numOfSuccess: req.body.numOfSuccess,
        };
        let result;
        if (exist) {
            result = await prisma.aboutHome.update({
                where: {
                    id: exist.id
                },
                data,
            })
        } else {
            result = await prisma.aboutHome.create({
                data
            })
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
}

const resethomeAbout = async (req, res) => {
    try {
        const exist = await prisma.aboutHome.findFirst();
        if (exist) {
            await prisma.aboutHome.delete({
                where: {
                    id: exist.id
                }
            })
        }
        res.status(200).json({
            success: true,
            message: "about Home Reset Successfully",
        })
    } catch (err) {
        res.status(400).json({
            message: "about Home Reset faild",
            error: err.message
        })
    }
}

const gethomeAbout = async (req, res) => {
    try {
        const data = await prisma.aboutHome.findFirst();
        res.status(200).json({
            success: true,
            data,
            include: {
                features: true
            }
        })
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        })
    }
}
const addAboutFeatures = async (req, res) => {

    try {
        const aboutHome = await prisma.aboutHome.findFirst();
        if (!aboutHome) {
            return res.status(404).json({
                success: false,
                message: "About Home not found",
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
            aboutHomeId: Number(aboutHome.id),
        };

        if (req.imgUrl) {
            data.icon = req.imgUrl;
        }

        const feature = await prisma.aboutFeature.create({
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
const getAboutFeatures = async (req, res) => {
    try {
        const features = await prisma.aboutFeature.findMany({
            orderBy: {
                id: "asc",
            },
            include: {
                aboutHome: true,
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
const deleteAboutFeature = async (req, res) => {
    try {
        await prisma.aboutFeature.delete({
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
const updateAboutFeature = async (req, res) => {
    try {
        const exist = await prisma.aboutFeature.findUnique({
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

        const feature = await prisma.aboutFeature.update({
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

// Home Ads
const upsertHomeAds = async (req, res) => {
    try {
        const exist = await prisma.homeAds.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
        };
        let result;

        if (exist) {
            result = await prisma.homeAds.update({
                where: {
                    id: exist.id
                },
                data,
            })
        } else {
            result = await prisma.homeAds.create({
                data
            })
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
}

const resetHomeAds = async (req, res) => {
    try {
        const exist = await prisma.homeAds.findFirst();
        if (exist) {
            await prisma.homeAds.delete({
                where: {
                    id: exist.id
                }
            })
        }
        res.status(200).json({
            success: true,
            message: "Home Ads Reset Successfully",
        })
    } catch (err) {
        res.status(400).json({
            message: "Home Ads Reset failed",
            error: err.message
        })
    }
}

const getHomeAds = async (req, res) => {
    try {
        const data = await prisma.homeAds.findFirst({
            include: {
                features: true
            }
        });
        res.status(200).json({
            success: true,
            data,
        })
    } catch (err) {
        res.status(500).json({
            message: "data fetch failed",
            error: err.message
        })
    }
}

// Home Ads Features
const addHomeAdsFeatures = async (req, res) => {
    try {
        const homeAds = await prisma.homeAds.findFirst();
        if (!homeAds) {
            return res.status(404).json({
                success: false,
                message: "Home Ads section not found",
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
            homeAdsId: Number(homeAds.id),
        };

        const feature = await prisma.homeAdsFeatures.create({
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

const getHomeAdsFeatures = async (req, res) => {
    try {
        const features = await prisma.homeAdsFeatures.findMany({
            orderBy: {
                id: "asc",
            },
            include: {
                HomeAds: true,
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

const updateHomeAdsFeature = async (req, res) => {
    try {
        const exist = await prisma.homeAdsFeatures.findUnique({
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

        const feature = await prisma.homeAdsFeatures.update({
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

const deleteHomeAdsFeature = async (req, res) => {
    try {
        await prisma.homeAdsFeatures.delete({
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

const getHomePage = async (req, res) => {
    try {
        const header = await prisma.headerHome.findFirst();
        const servicesSettings = await prisma.homeServicesSettings.findFirst({
            orderBy: {
                id: "asc"
            }
        });
        const about = await prisma.aboutHome.findFirst({
            include: {
                features: {
                    orderBy: {
                        id: "asc"
                    }
                }
            }
        });
        const ads = await prisma.homeAds.findFirst({
            include: {
                features: {
                    orderBy: {
                        id: "asc"
                    }
                }
            }
        });
        const services = await prisma.servicesIntroduced.findMany({
            orderBy: {
                id: "asc"
            }
        });
        const partners = await prisma.partenerLogos.findMany({
            orderBy: {
                id: "asc"
            }
        });
        const paymentLogos = await prisma.payments.findMany({
            orderBy: {
                id: "asc"
            }
        });

        res.status(200).json({
            success: true,
            data: {
                header,
                about,
                ads,
                services,
                homeServicesSource: servicesSettings?.source || "LEGAL",
                partners,
                payments: paymentLogos
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getHomeServicesSettings = async (req, res) => {
    try {
        const settings = await prisma.homeServicesSettings.findFirst({
            orderBy: {
                id: "asc"
            }
        });

        res.status(200).json({
            success: true,
            data: {
                source: settings?.source || "LEGAL"
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const upsertHomeServicesSettings = async (req, res) => {
    try {
        const normalizedSource = String(req.body.source || "").toUpperCase();
        if (!["LEGAL", "CONSULTING"].includes(normalizedSource)) {
            return res.status(400).json({
                success: false,
                message: "source must be LEGAL or CONSULTING."
            });
        }

        const exist = await prisma.homeServicesSettings.findFirst({
            orderBy: {
                id: "asc"
            }
        });

        const result = exist
            ? await prisma.homeServicesSettings.update({
                where: {
                    id: exist.id
                },
                data: {
                    source: normalizedSource
                }
            })
            : await prisma.homeServicesSettings.create({
                data: {
                    source: normalizedSource
                }
            });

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

// --- Services Introduced CRUD ---
const createServiceIntroduced = async (req, res) => {
    try {
        const { titleAr, titleEn, descAr, descEn } = req.body;
        if (!titleAr || !titleEn || !descAr || !descEn) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, and descEn are required."
            });
        }
        if (!req.iconUrl || !req.imgUrl) {
            return res.status(400).json({
                success: false,
                message: "Both icon and main image (img) are required."
            });
        }

        const service = await prisma.servicesIntroduced.create({
            data: {
                titleAr,
                titleEn,
                descAr,
                descEn,
                icon: req.iconUrl,
                img: req.imgUrl
            }
        });

        res.status(201).json({
            success: true,
            data: service
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

const getServicesIntroduced = async (req, res) => {
    try {
        const list = await prisma.servicesIntroduced.findMany({
            orderBy: { id: "asc" }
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

const updateServiceIntroduced = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.servicesIntroduced.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({
                success: false,
                message: "Service not found."
            });
        }

        const { titleAr, titleEn, descAr, descEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (req.iconUrl) data.icon = req.iconUrl;
        if (req.imgUrl) data.img = req.imgUrl;

        const updated = await prisma.servicesIntroduced.update({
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

const deleteServiceIntroduced = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.servicesIntroduced.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({
            success: true,
            message: "Service deleted successfully."
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

module.exports = {
    upsertHeaderHome,
    resetHeaderHome,
    getHeaderHome,

    upserthomeAbout,
    gethomeAbout,
    resethomeAbout,

    addAboutFeatures,
    getAboutFeatures,
    updateAboutFeature,
    deleteAboutFeature,

    upsertHomeAds,
    resetHomeAds,
    getHomeAds,

    addHomeAdsFeatures,
    getHomeAdsFeatures,
    updateHomeAdsFeature,
    deleteHomeAdsFeature,

    getHomePage,
    getHomeServicesSettings,
    upsertHomeServicesSettings,

    createServiceIntroduced,
    getServicesIntroduced,
    updateServiceIntroduced,
    deleteServiceIntroduced
};
