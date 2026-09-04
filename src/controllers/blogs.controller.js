const prisma = require("../config");
const slugify = require("slugify");
const { generateSeoData, mergeSeoData } = require("../utils/seoGenerator");


// --- Header Blogs ---
const upsertHeaderBlogs = async (req, res) => {
    try {
        const exist = await prisma.headerBlogs.findFirst();
        const data = {
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
        };
        let result;

        if (exist) {
            result = await prisma.headerBlogs.update({
                where: { id: exist.id },
                data,
            });
        } else {
            result = await prisma.headerBlogs.create({
                data,
            });
        }

        // Generate and upsert static SEO for blogs page
        const existSeo = await prisma.seo.findUnique({ where: { pageName: "blog" } });
        const oldAutoSeo = exist ? generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            type: "blog"
        }) : null;
        const newAutoSeo = generateSeoData({
            titleAr: req.body.titleAr,
            titleEn: req.body.titleEn,
            descAr: req.body.descAr,
            descEn: req.body.descEn,
            type: "blog"
        });
        const seoData = mergeSeoData(existSeo, newAutoSeo, oldAutoSeo);

        await prisma.seo.upsert({
            where: { pageName: "blog" },
            create: {
                ...seoData,
                pageName: "blog"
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

const getHeaderBlogs = async (req, res) => {
    try {
        const data = await prisma.headerBlogs.findFirst();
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

const resetHeaderBlogs = async (req, res) => {
    try {
        const exist = await prisma.headerBlogs.findFirst();
        if (exist) {
            await prisma.headerBlogs.delete({
                where: { id: exist.id },
            });
        }
        res.status(200).json({
            success: true,
            message: "Header Blogs Reset Successfully",
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};


// --- Consolidated Page Endpoint ---
const getBlogsPage = async (req, res) => {
    try {
        const header = await prisma.headerBlogs.findFirst();
        const blogs = await prisma.blog.findMany({
            where: { isPublished: true },
            include: {
                category: true,
                seo: true
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        const categories = await prisma.category.findMany({
            orderBy: {
                id: "asc"
            }
        });
        const recentlyAdded = await prisma.blog.findMany({
            where: {
                isPublished: true,
            },
            orderBy: {
                createdAt: "desc",
            },
            take: 3,
            include: {
                category: true,
                seo: true,
            },
        });
        res.status(200).json({
            success: true,
            data: {
                header,
                blogs,
                categories,
                recentlyAdded
            }
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            message: err.message,
        });
    }
};

// --- Category CRUD ---
const createCategory = async (req, res) => {
    try {
        const { titleAr, titleEn } = req.body;
        if (!titleAr || !titleEn) {
            return res.status(400).json({ success: false, message: "titleAr and titleEn are required." });
        }
        if (!req.imgUrl) {
            return res.status(400).json({ success: false, message: "Image is required." });
        }

        const slug = slugify(titleEn || titleAr, { lower: true, strict: true }) || Date.now().toString();

        const category = await prisma.category.create({
            data: {
                titleAr,
                titleEn,
                slug,
                img: req.imgUrl
            }
        });
        res.status(201).json({ success: true, data: category });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getCategories = async (req, res) => {
    try {
        const list = await prisma.category.findMany({
            orderBy: { id: "asc" }
        });
        res.status(200).json({ success: true, data: list });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.category.findUnique({
            where: { id: Number(id) }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Category not found." });
        }

        const { titleAr, titleEn } = req.body;
        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) {
            data.titleEn = titleEn;
            data.slug = slugify(titleEn, { lower: true, strict: true }) || Date.now().toString();
        }
        if (req.imgUrl) data.img = req.imgUrl;

        const updated = await prisma.category.update({
            where: { id: Number(id) },
            data
        });
        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const blogsCount = await prisma.blog.count({
            where: { categoryId: Number(id) }
        });
        if (blogsCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete category as it has associated blogs. Delete or move blogs first."
            });
        }

        await prisma.category.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Category deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// --- Blog CRUD ---
const createBlog = async (req, res) => {
    try {
        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            contentAr,
            contentEn,
            location,
            categoryId,
            createdBy,
            readTime,
            isPublished
        } = req.body;

        if (!titleAr || !titleEn || !descAr || !descEn || !categoryId || !createdBy || !readTime) {
            return res.status(400).json({
                success: false,
                message: "titleAr, titleEn, descAr, descEn, categoryId, createdBy, and readTime are required."
            });
        }
        if (!req.imgUrl) {
            return res.status(400).json({ success: false, message: "Blog image is required." });
        }

        const category = await prisma.category.findUnique({
            where: { id: Number(categoryId) }
        });
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found." });
        }

        const slug = slugify(titleEn || titleAr, { lower: true, strict: true }) || Date.now().toString();

        const seoData = generateSeoData({
            titleAr,
            titleEn,
            descAr,
            descEn,
            slug,
            type: "blog",
            imgUrl: req.imgUrl
        });

        const blog = await prisma.blog.create({
            data: {
                titleAr,
                titleEn,
                descAr,
                descEn,
                contentAr: contentAr || "",
                contentEn: contentEn || "",
                location: location || "",
                categoryId: Number(categoryId),
                createdBy,
                readTime,
                slug,
                img: req.imgUrl,
                isPublished: isPublished !== undefined ? (isPublished === "true" || isPublished === true) : true,
                seo: {
                    create: seoData
                }
            },
            include: {
                seo: true,
                category: true
            }
        });

        res.status(201).json({ success: true, data: blog });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getBlogs = async (req, res) => {
    try {
        const { category, search, page = 1, limit = 10 } = req.query;

        // Parse pagination parameters
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
        const skip = (pageNum - 1) * limitNum;

        const where = { isPublished: true };

        if (category) {
            where.category = { slug: category };
        }

        if (search && search.trim()) {
            where.OR = [
                { titleAr: { contains: search, mode: "insensitive" } },
                { titleEn: { contains: search, mode: "insensitive" } },
                { descAr: { contains: search, mode: "insensitive" } },
                { descEn: { contains: search, mode: "insensitive" } }
            ];
        }

        // Get total count for pagination
        const total = await prisma.blog.count({ where });
        const recentlyAdded = await prisma.blog.findMany({
            where: {
                isPublished: true,
            },
            orderBy: {
                createdAt: "desc",
            },
            take: 3,
            include: {
                category: true,
                seo: true,
            },
        });
        const list = await prisma.blog.findMany({
            where,
            include: {
                category: true,
                seo: true,
                comments: true
            },
            orderBy: { createdAt: "desc" },
            skip,
            take: limitNum
        });

        const totalPages = Math.ceil(total / limitNum);

        res.status(200).json({
            success: true,
            data: list,
            recentlyAdded,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,

                totalPages,
                hasNextPage: pageNum < totalPages,
                hasPrevPage: pageNum > 1
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getBlogBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const blog = await prisma.blog.findUnique({
            where: { slug },
            include: {
                category: true,
                comments: {
                    orderBy: { createdAt: "desc" }
                },
                seo: true
            }
        });

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found." });
        }
        res.status(200).json({ success: true, data: blog });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const exist = await prisma.blog.findUnique({
            where: { id: Number(id) },
            include: { seo: true }
        });
        if (!exist) {
            return res.status(404).json({ success: false, message: "Blog not found." });
        }

        const {
            titleAr,
            titleEn,
            descAr,
            descEn,
            contentAr,
            contentEn,
            location,
            categoryId,
            createdBy,
            readTime,
            isPublished
        } = req.body;

        const data = {};
        if (titleAr) data.titleAr = titleAr;
        if (titleEn) data.titleEn = titleEn;
        if (descAr) data.descAr = descAr;
        if (descEn) data.descEn = descEn;
        if (contentAr !== undefined) data.contentAr = contentAr;
        if (contentEn !== undefined) data.contentEn = contentEn;
        if (location !== undefined) data.location = location;
        if (categoryId) data.categoryId = Number(categoryId);
        if (createdBy) data.createdBy = createdBy;
        if (readTime) data.readTime = readTime;
        if (isPublished !== undefined) {
            data.isPublished = isPublished === "true" || isPublished === true;
        }
        if (req.imgUrl) {
            data.img = req.imgUrl;
        }

        // Generate automatic slug
        let updatedSlug = exist.slug;
        if (titleEn) {
            updatedSlug = slugify(titleEn, { lower: true, strict: true }) || exist.slug;
            data.slug = updatedSlug;
        } else if (titleAr && !exist.titleEn) {
            updatedSlug = slugify(titleAr, { lower: true, strict: true }) || exist.slug;
            data.slug = updatedSlug;
        }

        // Automatically generate all SEO data based on merged post details
        const oldAutoSeo = generateSeoData({
            titleAr: exist.titleAr,
            titleEn: exist.titleEn,
            descAr: exist.descAr,
            descEn: exist.descEn,
            slug: exist.slug,
            type: "blog",
            imgUrl: exist.img
        });

        const newAutoSeo = generateSeoData({
            titleAr: titleAr || exist.titleAr,
            titleEn: titleEn || exist.titleEn,
            descAr: descAr || exist.descAr,
            descEn: descEn || exist.descEn,
            slug: updatedSlug,
            type: "blog",
            imgUrl: req.imgUrl || exist.img
        });

        const seoData = mergeSeoData(exist.seo, newAutoSeo, oldAutoSeo);

        const updated = await prisma.blog.update({
            where: { id: Number(id) },
            data: {
                ...data,
                seo: {
                    upsert: {
                        create: seoData,
                        update: seoData
                    }
                }
            },
            include: {
                seo: true,
                category: true
            }
        });

        res.status(200).json({ success: true, data: updated });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;
        const blog = await prisma.blog.findUnique({
            where: { id: Number(id) }
        });
        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found." });
        }

        await prisma.seo.deleteMany({
            where: { blogId: Number(id) }
        });

        await prisma.blog.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ success: true, message: "Blog post deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};


// --- Comment CRUD ---
const addComment = async (req, res) => {
    try {
        const { name, email, content, blogId } = req.body;
        if (!name || !content || !blogId) {
            return res.status(400).json({ success: false, message: "name, content, and blogId are required." });
        }

        const blog = await prisma.blog.findUnique({
            where: { id: Number(blogId) }
        });
        if (!blog) {
            return res.status(404).json({ success: false, message: "Associated Blog post not found." });
        }

        const comment = await prisma.comment.create({
            data: {
                name,
                email: email || null,
                content,
                blogId: Number(blogId)
            }
        });

        res.status(201).json({ success: true, data: comment });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        await prisma.comment.delete({
            where: { id: Number(id) }
        });
        res.status(200).json({ success: true, message: "Comment deleted successfully." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
const getCommentsByBlogId = async (req, res) => {
    try {
        const { blogId } = req.params;
        const comments = await prisma.comment.findMany({
            where: { blogId: Number(blogId) },
            orderBy: { createdAt: "desc" }
        });
        res.status(200).json({ success: true, data: comments });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
}
module.exports = {
    upsertHeaderBlogs,
    getHeaderBlogs,
    resetHeaderBlogs,
    getBlogsPage,

    createCategory,
    getCategories,
    updateCategory,
    deleteCategory,

    createBlog,
    getBlogs,
    getBlogBySlug,
    updateBlog,
    deleteBlog,

    addComment,
    deleteComment,
    getCommentsByBlogId
};
