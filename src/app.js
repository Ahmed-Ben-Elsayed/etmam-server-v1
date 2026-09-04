const { configDotenv } = require("dotenv");
configDotenv();
const express = require("express");
const cors = require("cors");
const prisma = require("./config");
const authRoutes = require("./routes/auth.routes")
const homeRoutes = require("./routes/home.routes")
const aboutRoutes = require("./routes/about.routes")
const advertsRoutes = require("./routes/adverts.routes")
const paymentsRoutes = require("./routes/payments.routes")
const plansRoutes = require("./routes/plans.routes")
const offersRoutes = require("./routes/offers.routes")
const consultationRoutes = require("./routes/consultation.routes")
const partnersRoutes = require("./routes/partners.routes")
const contactRoutes = require("./routes/contact.routes")
const footerRoutes = require("./routes/footer.routes")
const termsRoutes = require("./routes/terms.routes")
const servicesRoutes = require("./routes/services.routes")
const blogsRoutes = require("./routes/blogs.routes")
const seoRoutes = require("./routes/seo.routes")
const redirectsRoutes = require("./routes/redirects.routes")
const seedRoutes = require("./routes/seed.routes")
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth" , authRoutes)
app.use("/api/home" , homeRoutes)
app.use("/api/about", aboutRoutes)
app.use("/api/adverts", advertsRoutes)
app.use("/api/payments", paymentsRoutes)
app.use("/api/plans", plansRoutes)
app.use("/api/offers", offersRoutes)
app.use("/api/consultations", consultationRoutes)
app.use("/api/partners", partnersRoutes)
app.use("/api/contact", contactRoutes)
app.use("/api/footer", footerRoutes)
app.use("/api/terms", termsRoutes)
app.use("/api/services", servicesRoutes)
app.use("/api/blogs", blogsRoutes)
app.use("/api/seo", seoRoutes)
app.use("/api/redirects", redirectsRoutes)
app.use("/api/seed", seedRoutes)
const port = process.env.PORT || 8000;

app.listen(port, async () => {
  try {
    await prisma.$connect();

    console.log(`Server running at ${port}`);
    console.log("Database connected");
  } catch (error) {
    console.log("Database connection failed");
    console.error(error);
  }
});
