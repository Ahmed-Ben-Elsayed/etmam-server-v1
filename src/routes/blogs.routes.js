const express = require("express");
const router = express.Router();

const blogsController = require("../controllers/blogs.controller");

const auth = require("../middlewares/auth");
const admin = require("../middlewares/admin");

const upload = require("../middlewares/upload.middleware");
const uploadImageToCloudinary = require("../middlewares/uploadImageToCloudinary");

// --- Blogs Page Content & Headers ---
router.get("/page-content", blogsController.getBlogsPage);
router.post("/header", auth, admin, blogsController.upsertHeaderBlogs);
router.get("/header", blogsController.getHeaderBlogs);
router.delete("/header", auth, admin, blogsController.resetHeaderBlogs);

// --- Category CRUD ---
router.post(
  "/categories",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("blogs/categories"),
  blogsController.createCategory
);
router.get("/categories", blogsController.getCategories);
router.put(
  "/categories/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("blogs/categories"),
  blogsController.updateCategory
);
router.delete("/categories/:id", auth, admin, blogsController.deleteCategory);

// --- Blog CRUD ---
router.post(
  "/",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("blogs/posts"),
  blogsController.createBlog
);
router.get("/", blogsController.getBlogs);
router.get("/post/:slug", blogsController.getBlogBySlug);
router.put(
  "/:id",
  auth,
  admin,
  upload.single("img"),
  uploadImageToCloudinary("blogs/posts"),
  blogsController.updateBlog
);
router.delete("/:id", auth, admin, blogsController.deleteBlog);

// --- Comments ---
router.post("/comments", blogsController.addComment);
router.delete("/comments/:id", auth, admin, blogsController.deleteComment);
router.get("/comments/:blogId", blogsController.getCommentsByBlogId );

module.exports = router;
