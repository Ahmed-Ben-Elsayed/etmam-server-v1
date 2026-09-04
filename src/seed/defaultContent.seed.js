const fs = require("fs/promises");
const path = require("path");
const slugify = require("slugify");

const prisma = require("../config");
const cloudinary = require("../utils/cloudinary");
const { generateSeoData } = require("../utils/seoGenerator");

const defaultImagesRoot =
  process.env.SEED_ASSETS_DIR ||
  path.resolve(__dirname, "../../../etmam-front/public/images");

const cloudinaryFolder = process.env.SEED_CLOUDINARY_FOLDER || "etmam/default-content";

const assetDefinitions = {
  logo: ["optimized/logo.webp", "logo"],
  homeHero: ["optimized/homeman.webp", "home-hero"],
  aboutPrimary: ["optimized/about-primary.webp", "about-primary"],
  aboutSecondary: ["optimized/about-secondary.webp", "about-secondary"],
  legalHeader: ["optimized/legal-services-bg.webp", "legal-header"],
  consultingHeader: ["optimized/services-bg.webp", "consulting-header"],
  blogHeader: ["optimized/blog-bg.webp", "blog-header"],
  contactHeader: ["optimized/contact-bg.webp", "contact-header"],
  offersHeader: ["optimized/offers-bg.webp", "offers-header"],
  packagesHeader: ["optimized/packages-bg.webp", "packages-header"],
  advertOne: ["optimized/ads-bg.webp", "advert-one"],
  advertTwo: ["Adss.png", "advert-two"],
  advertThree: ["adsbg.png", "advert-three"],
  legalIconOne: ["solar_documents-bold.png", "legal-icon-one"],
  legalIconTwo: ["lsicon_order-edit-filled.png", "legal-icon-two"],
  legalIconThree: ["tabler_certificate.png", "legal-icon-three"],
  serviceFeatureOne: ["CheckMark.png", "service-feature-one"],
  serviceFeatureTwo: ["hugeicons_date-time.png", "service-feature-two"],
  serviceFeatureThree: ["grommet-icons_user-expert.png", "service-feature-three"],
  legalImageOne: ["mens.png", "legal-image-one"],
  legalImageTwo: ["mens2.jpg", "legal-image-two"],
  legalImageThree: ["men3.jpg", "legal-image-three"],
  consultingCategoryOne: ["mdi_company (4).png", "consulting-category-one"],
  consultingCategoryTwo: ["mdi_building.png", "consulting-category-two"],
  consultingCategoryThree: ["mdi_chat.png", "consulting-category-three"],
  consultingServiceOne: ["optimized/request-man.webp", "consulting-service-one"],
  consultingServiceTwo: ["optimized/about-primary.webp", "consulting-service-two"],
  consultingServiceThree: ["optimized/about-secondary.webp", "consulting-service-three"],
  blogOne: ["blog.jpg", "blog-one"],
  blogTwo: ["blogsbg.png", "blog-two"],
  blogThree: ["Rectangle 3465114 (3).png", "blog-three"],
  offerOne: ["offer1.png", "offer-one"],
  offerTwo: ["offers2.png", "offer-two"],
  offerThree: ["offers3.png", "offer-three"],
  partnerOne: ["logoMinistry.png", "partner-one"],
  partnerTwo: ["Link1.png", "partner-two"],
  partnerThree: ["Link2.png", "partner-three"],
  partnerFour: ["Link3.png", "partner-four"],
  paymentOne: ["Payment method icon.png", "payment-one"],
  paymentTwo: ["Payment method icon-1.png", "payment-two"],
  paymentThree: ["Payment method icon-2.png", "payment-three"],
  paymentFour: ["Payment method icon-3.png", "payment-four"],
  paymentFive: ["Payment method icon-4.png", "payment-five"],
  socialWhatsApp: ["mdi_chat.png", "social-whatsapp"],
  socialLinkedIn: ["mdi_company (4).png", "social-linkedin"],
  socialX: ["iconamoon_search-light.png", "social-x"],
};

const ensureCloudinaryReady = () => {
  const hasCloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_NAME;
  const hasKey = process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_KEY;
  const hasSecret = process.env.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_SECRET;

  if (!hasCloudName || !hasKey || !hasSecret) {
    throw new Error(
      "Cloudinary credentials are required before seeding. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }
};

const getAssetPath = (relativePath) =>
  path.join(defaultImagesRoot, ...relativePath.split("/"));

const uploadAsset = async ([relativePath, publicId]) => {
  const filePath = getAssetPath(relativePath);
  await fs.access(filePath);

  const result = await cloudinary.uploader.upload(filePath, {
    folder: cloudinaryFolder,
    public_id: publicId,
    overwrite: true,
    invalidate: true,
    resource_type: "auto",
  });

  return result.secure_url;
};

const uploadDefaultAssets = async (logger = () => {}) => {
  ensureCloudinaryReady();
  logger("Uploading seed images to Cloudinary...");

  const uploaded = {};
  const entries = Object.entries(assetDefinitions);
  const batchSize = 4;

  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async ([key, definition]) => [key, await uploadAsset(definition)])
    );

    for (const [key, url] of results) {
      uploaded[key] = url;
    }
  }

  return uploaded;
};

const upsertSingleton = async (modelName, data) => {
  const model = prisma[modelName];
  const current = await model.findFirst({ orderBy: { id: "asc" } });

  if (current) {
    return model.update({
      where: { id: current.id },
      data,
    });
  }

  return model.create({ data });
};

const upsertByFirstMatch = async (modelName, where, createData, updateData = createData) => {
  const model = prisma[modelName];
  const current = await model.findFirst({ where, orderBy: { id: "asc" } });

  if (current) {
    return model.update({
      where: { id: current.id },
      data: updateData,
    });
  }

  return model.create({ data: createData });
};

const upsertPageSeo = async (pageName, data) => {
  const seoData = generateSeoData(data);

  return prisma.seo.upsert({
    where: { pageName },
    create: {
      ...seoData,
      pageName,
    },
    update: seoData,
  });
};

const seoForItem = (item, type, imgUrl) =>
  generateSeoData({
    titleAr: item.titleAr,
    titleEn: item.titleEn,
    descAr: item.descAr,
    descEn: item.descEn,
    slug: item.slug,
    type,
    imgUrl,
  });

const buildSlug = (value) =>
  slugify(value, {
    lower: true,
    strict: true,
  });

const makeServiceCollections = (titleAr, titleEn, kindAr, kindEn) => ({
  features: [
    {
      titleAr: `تحليل متطلبات ${titleAr}`,
      titleEn: `${titleEn} Requirements Analysis`,
      descAr: `نراجع وضع العميل الحالي ونحدد المستندات والخطوات المناسبة قبل بدء ${kindAr}.`,
      descEn: `We review the client's current position and define the documents and steps needed before starting the ${kindEn}.`,
    },
    {
      titleAr: "متابعة تنفيذية دقيقة",
      titleEn: "Focused Execution Follow-Up",
      descAr: "فريق متخصص يتابع الطلبات والملاحظات والمواعيد حتى اكتمال الإجراء.",
      descEn: "A specialist team follows submissions, notes, and timelines until the procedure is complete.",
    },
    {
      titleAr: "تقرير جاهزية واضح",
      titleEn: "Clear Readiness Report",
      descAr: "تحصل على تقرير مبسط يوضح ما تم إنجازه وما يحتاج إلى استكمال.",
      descEn: "You receive a simple report showing completed work and remaining actions.",
    },
  ],
  conditions: [
    {
      lineAr: "توفر بيانات العميل أو الشركة الأساسية بشكل صحيح.",
      lineEn: "Accurate client or company basic information must be available.",
    },
    {
      lineAr: "تقديم المستندات الرسمية المطلوبة بصيغ واضحة وقابلة للمراجعة.",
      lineEn: "Required official documents must be provided in clear reviewable formats.",
    },
    {
      lineAr: "تحديد شخص مفوض للتواصل واعتماد المخرجات.",
      lineEn: "An authorized contact person must be assigned for approvals and coordination.",
    },
    {
      lineAr: "قد تختلف المدة النهائية حسب سرعة الجهات أو اكتمال البيانات.",
      lineEn: "Final timelines may vary based on authority response times and data completeness.",
    },
  ],
  questions: [
    {
      QuestionAr: `هل خدمة ${titleAr} مناسبة قبل تجهيز كل المستندات؟`,
      QuestionEn: `Is ${titleEn} useful before all documents are ready?`,
      answerAr: "نعم، نبدأ عادة بتقييم المتطلبات وتحديد النواقص حتى لا تضيع وقتك في تجهيز غير المطلوب.",
      answerEn: "Yes. We usually start by assessing requirements and gaps so you do not spend time preparing unnecessary documents.",
      sortOrder: 1,
    },
    {
      QuestionAr: "هل تشمل الخدمة المتابعة بعد تقديم الطلب؟",
      QuestionEn: "Does the service include follow-up after submission?",
      answerAr: "نعم، تشمل المتابعة وتحديثك بالمستجدات وتوضيح أي ملاحظات تظهر أثناء التنفيذ.",
      answerEn: "Yes. It includes follow-up, status updates, and clarification of any notes raised during execution.",
      sortOrder: 2,
    },
    {
      QuestionAr: "هل يمكن تخصيص نطاق العمل حسب حالتي؟",
      QuestionEn: "Can the scope be customized for my case?",
      answerAr: "نعم، يتم تحديد نطاق الخدمة بعد فهم الحالة والهدف والجدول الزمني المطلوب.",
      answerEn: "Yes. The scope is defined after understanding your situation, objective, and preferred timeline.",
      sortOrder: 3,
    },
  ],
});

const seedHome = async (assets) => {
  await upsertSingleton("headerHome", {
    titleAr: "إتمام للخدمات القانونية والاستشارية",
    titleEn: "Etmam Legal and Consulting Services",
    contentAr: "حلول متكاملة للإقامة المميزة وتأسيس الأعمال",
    contentEn: "Integrated solutions for premium residency and business setup",
    descAr:
      "نساعد الأفراد والشركات على إنجاز إجراءاتهم القانونية والاستشارية بخطوات واضحة ومتابعة دقيقة من البداية حتى التسليم.",
    descEn:
      "We help individuals and companies complete legal and consulting procedures through clear steps and focused follow-up from start to delivery.",
    img: assets.homeHero,
  });

  await upsertPageSeo("home", {
    titleAr: "إتمام للخدمات القانونية والاستشارية",
    titleEn: "Etmam Legal and Consulting Services",
    descAr: "حلول متكاملة للإقامة المميزة وتأسيس الأعمال والاستشارات.",
    descEn: "Integrated premium residency, business setup, and consulting solutions.",
    type: "home",
    imgUrl: assets.homeHero,
  });

  const aboutHome = await upsertSingleton("aboutHome", {
    titleAr: "نختصر عليك الطريق من الفكرة إلى الإنجاز",
    titleEn: "We shorten the path from idea to completion",
    descAr:
      "يجمع فريق إتمام بين الخبرة النظامية والفهم العملي لاحتياجات المستثمرين ورواد الأعمال والأفراد الباحثين عن حلول إقامة واستقرار.",
    descEn:
      "Etmam combines regulatory knowledge with practical understanding of investors, entrepreneurs, and individuals seeking residency and stability solutions.",
    numOfSuccess: 420,
  });

  const homeFeatures = [
    {
      icon: assets.serviceFeatureOne,
      titleAr: "وضوح كامل",
      titleEn: "Full Clarity",
      descAr: "نشرح المتطلبات والخطوات قبل التنفيذ حتى تعرف ما الذي سيحدث ومتى.",
      descEn: "We explain requirements and steps before execution so you know what happens and when.",
    },
    {
      icon: assets.serviceFeatureTwo,
      titleAr: "التزام بالوقت",
      titleEn: "Timeline Commitment",
      descAr: "نرتب الأولويات ونراقب المواعيد لتقليل التأخير غير الضروري.",
      descEn: "We organize priorities and monitor deadlines to reduce unnecessary delay.",
    },
    {
      icon: assets.serviceFeatureThree,
      titleAr: "متابعة شخصية",
      titleEn: "Personal Follow-Up",
      descAr: "تتواصل مع فريق يعرف ملفك ويحدثك بالمستجدات بشكل مستمر.",
      descEn: "You work with a team that knows your file and keeps you updated.",
    },
  ];

  for (const feature of homeFeatures) {
    await prisma.aboutFeature.upsert({
      where: { titleEn: feature.titleEn },
      create: {
        ...feature,
        aboutHomeId: aboutHome.id,
      },
      update: {
        ...feature,
        aboutHomeId: aboutHome.id,
      },
    });
  }

  const homeAds = await upsertSingleton("homeAds", {
    titleAr: "أرقام تعكس ثقة العملاء",
    titleEn: "Numbers that reflect client trust",
  });

  const homeAdsFeatures = [
    { count: 420, titleAr: "ملف تم إنجازه", titleEn: "Completed Files" },
    { count: 95, titleAr: "نسبة رضا العملاء", titleEn: "Client Satisfaction" },
    { count: 18, titleAr: "مجال خبرة واستشارة", titleEn: "Advisory Fields" },
  ];

  for (const feature of homeAdsFeatures) {
    await upsertByFirstMatch(
      "homeAdsFeatures",
      { titleEn: feature.titleEn, homeAdsId: homeAds.id },
      {
        ...feature,
        homeAdsId: homeAds.id,
      }
    );
  }

  const introducedServices = [
    {
      icon: assets.legalIconOne,
      img: assets.legalHeader,
      titleAr: "الإقامة المميزة",
      titleEn: "Premium Residency",
      descAr: "تقييم الأهلية وتجهيز الطلبات ومتابعتها حتى اكتمال الإجراء.",
      descEn: "Eligibility assessment, application preparation, and follow-up until completion.",
    },
    {
      icon: assets.consultingCategoryOne,
      img: assets.consultingHeader,
      titleAr: "تأسيس الأعمال",
      titleEn: "Business Setup",
      descAr: "استشارات عملية لتأسيس الشركات وبناء الهيكل النظامي المناسب.",
      descEn: "Practical advice for company formation and the right regulatory structure.",
    },
    {
      icon: assets.legalIconThree,
      img: assets.packagesHeader,
      titleAr: "الامتثال والحوكمة",
      titleEn: "Compliance and Governance",
      descAr: "سياسات وإجراءات تساعد المنشأة على العمل بوضوح وانضباط.",
      descEn: "Policies and procedures that help organizations operate clearly and consistently.",
    },
  ];

  for (const service of introducedServices) {
    await upsertByFirstMatch(
      "servicesIntroduced",
      { titleEn: service.titleEn },
      service
    );
  }

  await upsertSingleton("homeServicesSettings", {
    source: "CONSULTING",
  });
};

const seedAbout = async (assets) => {
  await upsertSingleton("headerAbout", {
    titleAr: "من نحن",
    titleEn: "About Etmam",
    descAr:
      "شركة متخصصة في الخدمات القانونية والاستشارية، تعمل على تحويل الإجراءات المعقدة إلى تجربة منظمة وواضحة.",
    descEn:
      "A legal and consulting services company that turns complex procedures into an organized and clear experience.",
  });

  await upsertPageSeo("about", {
    titleAr: "من نحن",
    titleEn: "About Etmam",
    descAr: "تعرف على إتمام وخبرتها في الإقامة المميزة والاستشارات.",
    descEn: "Learn about Etmam and its premium residency and consulting expertise.",
    type: "about",
    imgUrl: assets.aboutPrimary,
  });

  await upsertSingleton("aboutAbout", {
    titleAr: "خبرة عملية لخدمة قراراتك المهمة",
    titleEn: "Practical expertise for your important decisions",
    descAr:
      "نعمل مع الأفراد والشركات على فهم الهدف أولًا، ثم تصميم مسار تنفيذي يناسب المتطلبات النظامية والواقع العملي.",
    descEn:
      "We work with individuals and companies by understanding the goal first, then designing an execution path that fits regulations and practical realities.",
    counter: 420,
  });

  await upsertSingleton("visionMission", {
    visionTitleAr: "رؤيتنا",
    visionTitleEn: "Our Vision",
    visionDescAr: "أن تكون إتمام الشريك الأكثر وضوحًا واعتمادية في إنجاز الخدمات القانونية والاستشارية.",
    visionDescEn:
      "To be the clearest and most dependable partner for legal and consulting service delivery.",
    visionImg: assets.aboutPrimary,
    missionTitleAr: "رسالتنا",
    missionTitleEn: "Our Mission",
    missionDescAr: "تقديم خدمة مهنية مبنية على الفهم، التنظيم، والمتابعة الدقيقة.",
    missionDescEn: "To deliver professional service built on understanding, structure, and precise follow-up.",
    missionImg: assets.aboutSecondary,
  });

  const aboutAds = await upsertSingleton("aboutAds", {
    titleAr: "نقيس نجاحنا بنتائج واضحة",
    titleEn: "We measure success through clear outcomes",
    descAr: "كل ملف يبدأ بخطة واضحة وينتهي بتقرير يوضح ما تم إنجازه.",
    descEn: "Every file starts with a clear plan and ends with a report showing what was completed.",
  });

  const features = [
    { count: 420, titleAr: "عميل وملف", titleEn: "Clients and Files" },
    { count: 12, titleAr: "قطاع نخدمه", titleEn: "Served Sectors" },
    { count: 9, titleAr: "سنوات خبرة تراكمية", titleEn: "Years of Combined Experience" },
  ];

  for (const feature of features) {
    await upsertByFirstMatch(
      "aboutAdsFeatures",
      { titleEn: feature.titleEn, aboutAdsId: aboutAds.id },
      {
        ...feature,
        aboutAdsId: aboutAds.id,
      }
    );
  }

  const whyChoice = await upsertSingleton("whychoice", {});
  const whyFeatures = [
    {
      icon: assets.serviceFeatureOne,
      titleAr: "خطة قبل التنفيذ",
      titleEn: "Plan Before Execution",
      descAr: "نبدأ بتحديد المتطلبات والمخاطر حتى تكون الخطوة التالية محسوبة.",
      descEn: "We begin by defining requirements and risks so every next step is deliberate.",
    },
    {
      icon: assets.serviceFeatureTwo,
      titleAr: "تحديثات منتظمة",
      titleEn: "Regular Updates",
      descAr: "تعرف حالة ملفك دون الحاجة لمتابعة مرهقة.",
      descEn: "You know your file status without exhausting follow-ups.",
    },
    {
      icon: assets.serviceFeatureThree,
      titleAr: "حلول قابلة للتطبيق",
      titleEn: "Practical Solutions",
      descAr: "نقدم توصيات تراعي النظام والواقع التجاري في نفس الوقت.",
      descEn: "We provide recommendations that consider both regulation and business reality.",
    },
  ];

  for (const feature of whyFeatures) {
    await upsertByFirstMatch(
      "whychoiceFeatures",
      { titleEn: feature.titleEn, whychoiceId: whyChoice.id },
      {
        ...feature,
        whychoiceId: whyChoice.id,
      }
    );
  }
};

const legalServices = (assets) => [
  {
    slug: "premium-residency-eligibility-assessment",
    icon: assets.legalIconOne,
    img: assets.legalImageOne,
    titleAr: "تقييم أهلية الإقامة المميزة",
    titleEn: "Premium Residency Eligibility Assessment",
    descAr:
      "خدمة تفصيلية لتقييم فرص قبول طلب الإقامة المميزة قبل بدء التقديم، مع تقرير بالنواقص وخطة تجهيز واضحة.",
    descEn:
      "A detailed service to assess premium residency readiness before submission, including a gap report and preparation plan.",
    price: "يبدأ من 1200 ريال",
    time: "3 إلى 5 أيام عمل",
  },
  {
    slug: "premium-residency-application-filing",
    icon: assets.legalIconTwo,
    img: assets.legalImageTwo,
    titleAr: "تجهيز وتقديم طلب الإقامة المميزة",
    titleEn: "Premium Residency Application Filing",
    descAr:
      "نجهز ملف الطلب كاملًا، نراجع المستندات، ونرتب خطوات التقديم والمتابعة حتى صدور القرار.",
    descEn:
      "We prepare the full application file, review documents, and manage submission and follow-up until a decision is issued.",
    price: "يبدأ من 4500 ريال",
    time: "10 إلى 15 يوم عمل",
  },
  {
    slug: "family-residency-support",
    icon: assets.legalIconThree,
    img: assets.legalImageThree,
    titleAr: "دعم إضافة أفراد الأسرة",
    titleEn: "Family Residency Support",
    descAr:
      "خدمة مخصصة لتنظيم بيانات الأسرة، مراجعة الوثائق، وتجهيز المتطلبات المرتبطة بإضافتهم إلى ملف الإقامة.",
    descEn:
      "A dedicated service to organize family data, review documents, and prepare requirements for adding family members to the residency file.",
    price: "يبدأ من 2500 ريال",
    time: "5 إلى 8 أيام عمل",
  },
];

const seedLegalServices = async (assets) => {
  await upsertSingleton("headerServices", {
    titleAr: "خدمات الإقامة المميزة",
    titleEn: "Premium Residency Services",
    descAr: "خدمات قانونية منظمة تساعدك على تقييم وتجهيز ومتابعة ملف الإقامة المميزة.",
    descEn: "Structured legal services to assess, prepare, and follow up your premium residency file.",
  });

  await upsertPageSeo("legal-services", {
    titleAr: "خدمات الإقامة المميزة",
    titleEn: "Premium Residency Services",
    descAr: "تقييم وتجهيز ومتابعة طلبات الإقامة المميزة للأفراد والعائلات.",
    descEn: "Assessment, preparation, and follow-up for individual and family premium residency applications.",
    type: "legal-services",
    imgUrl: assets.legalHeader,
  });

  for (const item of legalServices(assets)) {
    const collections = makeServiceCollections(item.titleAr, item.titleEn, "الخدمة القانونية", "legal service");
    const seoData = seoForItem(item, "legal", item.img || item.icon);

    const service = await prisma.legalServices.upsert({
      where: { slug: item.slug },
      create: {
        ...item,
        isPublished: true,
        seo: {
          create: seoData,
        },
      },
      update: {
        ...item,
        isPublished: true,
        seo: {
          upsert: {
            create: seoData,
            update: seoData,
          },
        },
      },
    });

    for (const feature of collections.features) {
      await upsertByFirstMatch(
        "legalServicesFeatures",
        { titleEn: feature.titleEn, legalServicesId: service.id },
        {
          ...feature,
          icon: assets.serviceFeatureOne,
          legalServicesId: service.id,
        },
        {
          ...feature,
          icon: assets.serviceFeatureOne,
        }
      );
    }

    for (const condition of collections.conditions) {
      await upsertByFirstMatch(
        "legalServicesconditions",
        { lineEn: condition.lineEn, legalServicesId: service.id },
        {
          ...condition,
          legalServicesId: service.id,
        }
      );
    }

    for (const question of collections.questions) {
      await upsertByFirstMatch(
        "legalServicesQuestions",
        { QuestionEn: question.QuestionEn, legalServicesId: service.id },
        {
          ...question,
          legalServicesId: service.id,
        }
      );
    }
  }
};

const consultingCategories = (assets) => [
  {
    slug: "company-formation-governance",
    icon: assets.consultingCategoryOne,
    titleAr: "تأسيس الشركات والحوكمة",
    titleEn: "Company Formation and Governance",
    descAr: "خدمات تساعدك على تأسيس شركتك، تنظيم الشركاء، وبناء إطار حوكمة عملي.",
    descEn: "Services that help you form your company, organize partners, and build a practical governance framework.",
    services: [
      {
        titleAr: "تأسيس شركة جديدة",
        titleEn: "New Company Formation",
        descAr: "نرشدك في اختيار الشكل النظامي، تجهيز المتطلبات، ومتابعة خطوات التأسيس.",
        descEn: "We guide legal structure selection, requirements preparation, and formation steps.",
        price: "يبدأ من 3500 ريال",
        time: "7 إلى 12 يوم عمل",
      },
      {
        titleAr: "تصميم حوكمة الشركة",
        titleEn: "Corporate Governance Design",
        descAr: "إعداد صلاحيات ومسارات قرار تساعد الإدارة والشركاء على العمل بوضوح.",
        descEn: "Preparing authority and decision paths that help management and partners operate clearly.",
        price: "يبدأ من 5000 ريال",
        time: "10 إلى 15 يوم عمل",
      },
      {
        titleAr: "مراجعة اتفاقيات الشركاء",
        titleEn: "Shareholders Agreements Review",
        descAr: "مراجعة البنود التجارية والتنظيمية وتقديم ملاحظات عملية قبل التوقيع.",
        descEn: "Reviewing commercial and governance clauses with practical notes before signing.",
        price: "يبدأ من 2800 ريال",
        time: "4 إلى 7 أيام عمل",
      },
    ],
  },
  {
    slug: "investment-market-entry",
    icon: assets.consultingCategoryTwo,
    titleAr: "الاستثمار ودخول السوق",
    titleEn: "Investment and Market Entry",
    descAr: "استشارات لدراسة الدخول للسوق وترتيب خطوات الاستثمار والتوسع.",
    descEn: "Advisory services for market entry assessment, investment steps, and expansion planning.",
    services: [
      {
        titleAr: "دراسة دخول السوق السعودي",
        titleEn: "Saudi Market Entry Assessment",
        descAr: "تحليل أولي للفرص والمتطلبات والمخاطر قبل بدء الاستثمار.",
        descEn: "Initial analysis of opportunities, requirements, and risks before investment starts.",
        price: "يبدأ من 6500 ريال",
        time: "12 إلى 18 يوم عمل",
      },
      {
        titleAr: "ترخيص الاستثمار الأجنبي",
        titleEn: "Foreign Investment Licensing",
        descAr: "تجهيز المتطلبات ومتابعة المسار الاستشاري للحصول على الترخيص المناسب.",
        descEn: "Preparing requirements and following the advisory path for the right license.",
        price: "يبدأ من 7500 ريال",
        time: "15 إلى 25 يوم عمل",
      },
      {
        titleAr: "خطة التوسع التجاري",
        titleEn: "Business Expansion Plan",
        descAr: "بناء خطة عملية للتوسع تشمل الأولويات والتكلفة والجدول التنفيذي.",
        descEn: "Building a practical expansion plan covering priorities, cost, and execution timeline.",
        price: "يبدأ من 5800 ريال",
        time: "10 إلى 14 يوم عمل",
      },
    ],
  },
  {
    slug: "compliance-operational-excellence",
    icon: assets.consultingCategoryThree,
    titleAr: "الامتثال والتميز التشغيلي",
    titleEn: "Compliance and Operational Excellence",
    descAr: "خدمات تساعد المنشآت على ترتيب السياسات والإجراءات وتقليل المخاطر التشغيلية.",
    descEn: "Services that help organizations organize policies and procedures while reducing operational risks.",
    services: [
      {
        titleAr: "مراجعة الامتثال التشغيلي",
        titleEn: "Operational Compliance Review",
        descAr: "فحص الإجراءات الحالية وتحديد نقاط التحسين والمخاطر ذات الأولوية.",
        descEn: "Reviewing current procedures and identifying priority improvement points and risks.",
        price: "يبدأ من 4800 ريال",
        time: "8 إلى 12 يوم عمل",
      },
      {
        titleAr: "إعداد السياسات الداخلية",
        titleEn: "Internal Policies Drafting",
        descAr: "صياغة سياسات واضحة للعمليات اليومية والاعتمادات والمسؤوليات.",
        descEn: "Drafting clear policies for daily operations, approvals, and responsibilities.",
        price: "يبدأ من 5200 ريال",
        time: "10 إلى 15 يوم عمل",
      },
      {
        titleAr: "إعادة هيكلة الإجراءات",
        titleEn: "Process Restructuring",
        descAr: "تبسيط مسارات العمل وتحسين نقاط التسليم بين الفرق والإدارات.",
        descEn: "Simplifying workflows and improving handover points between teams and departments.",
        price: "يبدأ من 6200 ريال",
        time: "12 إلى 18 يوم عمل",
      },
    ],
  },
];

const upsertConsultingCategory = async (category, assets) => {
  const seoData = seoForItem(category, "consulting-category", category.icon);
  const current = await prisma.consultingServicesCategory.findUnique({
    where: { slug: category.slug },
    include: { seo: true },
  });

  if (!current) {
    return prisma.consultingServicesCategory.create({
      data: {
        slug: category.slug,
        icon: category.icon,
        titleAr: category.titleAr,
        titleEn: category.titleEn,
        descAr: category.descAr,
        descEn: category.descEn,
        isPublished: true,
        seo: {
          create: seoData,
        },
      },
    });
  }

  let seoId = current.seoId;
  if (seoId) {
    await prisma.seo.update({
      where: { id: seoId },
      data: seoData,
    });
  } else {
    const seo = await prisma.seo.create({ data: seoData });
    seoId = seo.id;
  }

  return prisma.consultingServicesCategory.update({
    where: { id: current.id },
    data: {
      icon: category.icon,
      titleAr: category.titleAr,
      titleEn: category.titleEn,
      descAr: category.descAr,
      descEn: category.descEn,
      isPublished: true,
      seoId,
    },
  });
};

const seedConsultingServices = async (assets) => {
  await upsertSingleton("headerConsultingServices", {
    titleAr: "الخدمات الاستشارية",
    titleEn: "Consulting Services",
    descAr: "فئات استشارية متخصصة تساعدك على تأسيس الأعمال، الاستثمار، وتحسين الامتثال.",
    descEn: "Specialized consulting categories for business setup, investment, and compliance improvement.",
  });

  await upsertPageSeo("consulting-services", {
    titleAr: "الخدمات الاستشارية",
    titleEn: "Consulting Services",
    descAr: "استشارات للشركات والمستثمرين تشمل التأسيس والحوكمة والامتثال.",
    descEn: "Consulting for companies and investors covering formation, governance, and compliance.",
    type: "consulting-services",
    imgUrl: assets.consultingHeader,
  });

  const consultingImages = [
    assets.consultingServiceOne,
    assets.consultingServiceTwo,
    assets.consultingServiceThree,
  ];

  for (const categoryData of consultingCategories(assets)) {
    const category = await upsertConsultingCategory(categoryData, assets);

    for (const [index, serviceData] of categoryData.services.entries()) {
      const slug = buildSlug(serviceData.titleEn);
      const item = {
        ...serviceData,
        slug,
        icon: category.icon,
        img: consultingImages[index % consultingImages.length],
      };
      const collections = makeServiceCollections(item.titleAr, item.titleEn, "الخدمة الاستشارية", "consulting service");
      const seoData = seoForItem(item, "consulting", item.img || item.icon);

      const service = await prisma.consultingServices.upsert({
        where: { slug },
        create: {
          ...item,
          isPublished: true,
          consultingServicesCategoryId: category.id,
          seo: {
            create: seoData,
          },
        },
        update: {
          ...item,
          isPublished: true,
          consultingServicesCategoryId: category.id,
          seo: {
            upsert: {
              create: seoData,
              update: seoData,
            },
          },
        },
      });

      for (const feature of collections.features) {
        await upsertByFirstMatch(
          "consultingServicesFeatures",
          { titleEn: feature.titleEn, consultingServicesId: service.id },
          {
            ...feature,
            icon: assets.serviceFeatureTwo,
            consultingServicesId: service.id,
          },
          {
            ...feature,
            icon: assets.serviceFeatureTwo,
          }
        );
      }

      for (const condition of collections.conditions) {
        await upsertByFirstMatch(
          "consultingServicesconditions",
          { lineEn: condition.lineEn, consultingServicesId: service.id },
          {
            ...condition,
            consultingServicesId: service.id,
          }
        );
      }

      for (const question of collections.questions) {
        await upsertByFirstMatch(
          "consultingServicesQuestions",
          { QuestionEn: question.QuestionEn, consultingServicesId: service.id },
          {
            ...question,
            consultingServicesId: service.id,
          }
        );
      }
    }
  }
};

const blogCategories = (assets) => [
  {
    slug: "premium-residency-guides",
    img: assets.legalHeader,
    titleAr: "أدلة الإقامة المميزة",
    titleEn: "Premium Residency Guides",
  },
  {
    slug: "business-setup",
    img: assets.consultingHeader,
    titleAr: "تأسيس الأعمال",
    titleEn: "Business Setup",
  },
  {
    slug: "compliance-governance",
    img: assets.packagesHeader,
    titleAr: "الامتثال والحوكمة",
    titleEn: "Compliance and Governance",
  },
];

const blogPosts = (assets, categoryMap) => [
  {
    slug: "premium-residency-readiness-checklist",
    img: assets.blogOne,
    location: "Saudi Arabia",
    categorySlug: "premium-residency-guides",
    titleAr: "قائمة جاهزية طلب الإقامة المميزة قبل التقديم",
    titleEn: "Premium Residency Readiness Checklist Before Applying",
    descAr: "دليل عملي يساعدك على معرفة النقاط الأساسية التي يجب مراجعتها قبل بدء طلب الإقامة المميزة.",
    descEn: "A practical guide to the main points you should review before starting a premium residency application.",
    contentAr: [
      "البدء في طلب الإقامة المميزة دون مراجعة مسبقة قد يؤدي إلى تأخير أو طلب مستندات إضافية. لذلك تبدأ الخطوة الصحيحة بفهم نوع الإقامة المناسب، والغرض من الطلب، والملف المالي والمهني للمتقدم.",
      "من المهم تجهيز نسخ واضحة من المستندات، والتأكد من تطابق البيانات بين الوثائق الرسمية، ومراجعة أي التزامات أو سوابق قد تؤثر على القرار. كما يساعد وجود جدول زمني واضح على ترتيب الأولويات وتجنب الاستعجال في نهاية العملية.",
      "في إتمام، ننصح دائمًا بتقرير جاهزية قبل التقديم. هذا التقرير لا يضمن القرار النهائي، لكنه يقلل المفاجآت ويجعل العميل يعرف ما يحتاج إلى استكماله قبل الدخول في المسار الرسمي.",
    ].join("\n\n"),
    contentEn: [
      "Starting a premium residency application without a prior review can lead to delays or additional document requests. The right first step is to understand the suitable residency type, the application purpose, and the applicant's financial and professional profile.",
      "It is important to prepare clear document copies, ensure consistency across official records, and review any obligations or history that may affect the decision. A clear timeline also helps prioritize tasks and avoid last-minute pressure.",
      "At Etmam, we usually recommend a readiness report before submission. It does not guarantee the final decision, but it reduces surprises and shows what needs to be completed before entering the official process.",
    ].join("\n\n"),
    createdBy: "Etmam Team",
    readTime: "5 دقائق",
  },
  {
    slug: "choosing-the-right-company-structure-in-saudi-arabia",
    img: assets.blogTwo,
    location: "Riyadh",
    categorySlug: "business-setup",
    titleAr: "كيف تختار الهيكل النظامي المناسب لشركتك؟",
    titleEn: "How to Choose the Right Legal Structure for Your Company",
    descAr: "اختيار الشكل النظامي للشركة يؤثر على المسؤولية، الإدارة، الضرائب، ودخول الشركاء.",
    descEn: "Choosing a company structure affects liability, management, tax handling, and partner entry.",
    contentAr: [
      "الهيكل النظامي ليس مجرد خطوة تسجيل، بل قرار يؤثر على طريقة إدارة الشركة وصلاحيات الشركاء وآلية دخول مستثمرين جدد. لذلك يجب ربط الاختيار بطبيعة النشاط وحجم المخاطر وخطة التوسع.",
      "الشركة ذات المسؤولية المحدودة قد تكون مناسبة لكثير من المشاريع، بينما تحتاج بعض النماذج إلى ترتيبات أكثر تفصيلًا في اتفاقيات الشركاء والحوكمة. الأهم أن يكون القرار مفهومًا قبل بدء التسجيل.",
      "المراجعة المبكرة توفر تكلفة تعديل لاحقة. عندما تكون الصلاحيات ونسب الملكية وآلية التخارج واضحة من البداية، يصبح نمو الشركة أكثر تنظيمًا.",
    ].join("\n\n"),
    contentEn: [
      "A legal structure is not just a registration step. It affects company management, partner authority, and the ability to bring in new investors. The choice should be connected to the activity, risk level, and expansion plan.",
      "A limited liability company may suit many projects, while other models need more detailed shareholder and governance arrangements. What matters most is understanding the decision before registration begins.",
      "Early review saves later restructuring cost. When authority, ownership percentages, and exit mechanisms are clear from the beginning, company growth becomes more organized.",
    ].join("\n\n"),
    createdBy: "Etmam Team",
    readTime: "6 دقائق",
  },
  {
    slug: "internal-policies-that-protect-growing-companies",
    img: assets.blogThree,
    location: "Jeddah",
    categorySlug: "compliance-governance",
    titleAr: "سياسات داخلية تحمي الشركات أثناء النمو",
    titleEn: "Internal Policies That Protect Growing Companies",
    descAr: "النمو السريع يحتاج سياسات واضحة تحدد المسؤوليات والاعتمادات ومسارات اتخاذ القرار.",
    descEn: "Fast growth needs clear policies for responsibilities, approvals, and decision-making paths.",
    contentAr: [
      "كلما توسعت الشركة زادت الحاجة إلى سياسات داخلية مكتوبة. الاعتماد على الاتفاق الشفهي قد ينجح في البداية، لكنه يصبح مصدر ارتباك عندما تتعدد الفرق والمهام والعملاء.",
      "أهم السياسات التي تحتاجها الشركات الناشئة والمتوسطة تشمل مصفوفة الصلاحيات، سياسة التعاقد، سياسة المشتريات، وإجراءات التعامل مع بيانات العملاء. هذه الوثائق تساعد الفريق على التصرف بثقة وتقلل المخاطر التشغيلية.",
      "السياسة الجيدة ليست وثيقة طويلة يصعب استخدامها. الأفضل أن تكون مختصرة، قابلة للتطبيق، ومتصلة بطريقة عمل الشركة الفعلية.",
    ].join("\n\n"),
    contentEn: [
      "As a company expands, written internal policies become more important. Verbal agreement may work at first, but it becomes confusing when teams, tasks, and clients increase.",
      "Key policies for startups and mid-sized companies include an authority matrix, contracting policy, procurement policy, and customer data handling procedures. These documents help teams act confidently and reduce operational risks.",
      "A good policy is not a long document that no one uses. It should be concise, practical, and connected to how the company actually operates.",
    ].join("\n\n"),
    createdBy: "Etmam Team",
    readTime: "4 دقائق",
  },
];

const seedBlogs = async (assets) => {
  await upsertSingleton("headerBlogs", {
    titleAr: "مدونة إتمام",
    titleEn: "Etmam Blog",
    descAr: "مقالات عملية حول الإقامة المميزة وتأسيس الأعمال والامتثال.",
    descEn: "Practical articles about premium residency, business setup, and compliance.",
  });

  await upsertPageSeo("blog", {
    titleAr: "مدونة إتمام",
    titleEn: "Etmam Blog",
    descAr: "مقالات عملية حول الإقامة المميزة وتأسيس الأعمال والامتثال.",
    descEn: "Practical articles about premium residency, business setup, and compliance.",
    type: "blog",
    imgUrl: assets.blogHeader,
  });

  const categoryMap = {};
  for (const category of blogCategories(assets)) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: category,
    });
    categoryMap[category.slug] = saved;
  }

  for (const post of blogPosts(assets, categoryMap)) {
    const category = categoryMap[post.categorySlug];
    const data = {
      img: post.img,
      location: post.location,
      titleAr: post.titleAr,
      titleEn: post.titleEn,
      descAr: post.descAr,
      descEn: post.descEn,
      contentAr: post.contentAr,
      contentEn: post.contentEn,
      slug: post.slug,
      categoryId: category.id,
      createdBy: post.createdBy,
      readTime: post.readTime,
      isPublished: true,
    };
    const seoData = seoForItem(post, "blog", post.img);

    await prisma.blog.upsert({
      where: { slug: post.slug },
      create: {
        ...data,
        seo: {
          create: seoData,
        },
      },
      update: {
        ...data,
        seo: {
          upsert: {
            create: seoData,
            update: seoData,
          },
        },
      },
    });
  }
};

const seedPlansOffersAndMedia = async (assets) => {
  const plans = [
    {
      monthlyprice: 1200,
      yearlyprice: 12000,
      descAr: "متابعة شهرية للملفات القانونية والاستشارية الصغيرة.",
      descEn: "Monthly follow-up for small legal and consulting files.",
      tagAr: "أساسية",
      tagEn: "Essential",
      features: [
        ["جلسة استشارية شهرية", "One monthly advisory session"],
        ["مراجعة مستندين", "Two document reviews"],
        ["تقرير حالة مختصر", "Short status report"],
      ],
    },
    {
      monthlyprice: 2500,
      yearlyprice: 25000,
      descAr: "باقة مناسبة للشركات التي تحتاج متابعة وإجراءات مستمرة.",
      descEn: "A plan for companies that need continuous follow-up and procedures.",
      tagAr: "الأكثر طلبًا",
      tagEn: "Most Popular",
      features: [
        ["ثلاث جلسات استشارية", "Three advisory sessions"],
        ["مراجعة عقود ومستندات", "Contracts and document review"],
        ["متابعة شهرية للمهام", "Monthly task follow-up"],
      ],
    },
    {
      monthlyprice: 4800,
      yearlyprice: 48000,
      descAr: "دعم متقدم للمنشآت والمستثمرين أصحاب الملفات متعددة المسارات.",
      descEn: "Advanced support for organizations and investors with multi-track files.",
      tagAr: "احترافية",
      tagEn: "Professional",
      features: [
        ["مدير حساب مخصص", "Dedicated account manager"],
        ["خطة عمل ربع سنوية", "Quarterly action plan"],
        ["أولوية في المتابعة", "Priority follow-up"],
      ],
    },
  ];

  for (const planData of plans) {
    const plan = await upsertByFirstMatch(
      "plans",
      { tagEn: planData.tagEn },
      {
        monthlyprice: planData.monthlyprice,
        yearlyprice: planData.yearlyprice,
        descAr: planData.descAr,
        descEn: planData.descEn,
        tagAr: planData.tagAr,
        tagEn: planData.tagEn,
      }
    );

    for (const [titleAr, titleEn] of planData.features) {
      await upsertByFirstMatch(
        "plansFeatures",
        { titleEn, plansId: plan.id },
        {
          titleAr,
          titleEn,
          plansId: plan.id,
        }
      );
    }
  }

  await upsertPageSeo("plans", {
    titleAr: "باقات الأسعار",
    titleEn: "Pricing Plans",
    descAr: "باقات مرنة للخدمات القانونية والاستشارية.",
    descEn: "Flexible plans for legal and consulting services.",
    type: "plans",
    imgUrl: assets.packagesHeader,
  });

  await upsertSingleton("headeroffers", {
    titleAr: "عروض إتمام",
    titleEn: "Etmam Offers",
    descAr: "عروض موسمية تساعدك على بدء خدمتك بتكلفة مناسبة.",
    descEn: "Seasonal offers that help you start your service at a suitable cost.",
  });

  await upsertPageSeo("offers", {
    titleAr: "عروض إتمام",
    titleEn: "Etmam Offers",
    descAr: "عروض على خدمات الإقامة والاستشارات.",
    descEn: "Offers on residency and consulting services.",
    type: "offers",
    imgUrl: assets.offersHeader,
  });

  const offers = [
    {
      slug: "premium-residency-readiness-offer",
      img: assets.offerOne,
      titleAr: "خصم 20% على تقييم الإقامة المميزة",
      titleEn: "20% Off Premium Residency Assessment",
      descAr: "ابدأ بتقييم جاهزية ملفك بسعر مخفض لفترة محدودة.",
      descEn: "Start your file readiness assessment at a reduced price for a limited time.",
    },
    {
      slug: "business-setup-starter-offer",
      img: assets.offerTwo,
      titleAr: "باقة تأسيس الأعمال للشركات الجديدة",
      titleEn: "Business Setup Starter Package",
      descAr: "استشارة تأسيس ومراجعة متطلبات النشاط ضمن باقة واحدة.",
      descEn: "Formation advisory and activity requirements review in one package.",
    },
    {
      slug: "compliance-review-offer",
      img: assets.offerThree,
      titleAr: "مراجعة امتثال مختصرة للمنشآت",
      titleEn: "Focused Compliance Review for Companies",
      descAr: "مراجعة أولية للسياسات والإجراءات مع توصيات قابلة للتنفيذ.",
      descEn: "Initial policy and procedure review with actionable recommendations.",
    },
  ];

  for (const offer of offers) {
    const seoData = seoForItem(offer, "offer", offer.img);
    await prisma.offers.upsert({
      where: { slug: offer.slug },
      create: {
        ...offer,
        seo: {
          create: seoData,
        },
      },
      update: {
        ...offer,
        seo: {
          upsert: {
            create: seoData,
            update: seoData,
          },
        },
      },
    });
  }

  const adverts = [
    {
      titleAr: "استشارة أولية لملف الإقامة",
      titleEn: "Initial Residency File Advisory",
      img: assets.advertOne,
    },
    {
      titleAr: "ابدأ تأسيس شركتك بثقة",
      titleEn: "Start Your Company with Confidence",
      img: assets.advertTwo,
    },
    {
      titleAr: "رتب امتثال منشأتك",
      titleEn: "Organize Your Company Compliance",
      img: assets.advertThree,
    },
  ];

  for (const advert of adverts) {
    await upsertByFirstMatch("advertsMent", { titleEn: advert.titleEn }, advert);
  }

  for (const img of [assets.partnerOne, assets.partnerTwo, assets.partnerThree, assets.partnerFour]) {
    await upsertByFirstMatch("partenerLogos", { img }, { img });
  }

  for (const img of [
    assets.paymentOne,
    assets.paymentTwo,
    assets.paymentThree,
    assets.paymentFour,
    assets.paymentFive,
  ]) {
    await upsertByFirstMatch("payments", { img }, { img });
  }
};

const seedContactFooterAndTerms = async (assets) => {
  await upsertSingleton("headercontact", {
    titleAr: "تواصل معنا",
    titleEn: "Contact Us",
    descAr: "شاركنا احتياجك وسيقوم فريق إتمام بالتواصل معك لتحديد الخطوة المناسبة.",
    descEn: "Share your need and the Etmam team will contact you to define the right next step.",
  });

  await upsertPageSeo("contact", {
    titleAr: "تواصل معنا",
    titleEn: "Contact Us",
    descAr: "تواصل مع إتمام لطلب خدمة قانونية أو استشارية.",
    descEn: "Contact Etmam to request a legal or consulting service.",
    type: "contact",
    imgUrl: assets.contactHeader,
  });

  await upsertSingleton("contactInfo", {
    whatsApp: "+966 55 000 0000",
    phone: "+966 11 000 0000",
    email: "info@etmam.sa",
    location: "Riyadh, Saudi Arabia",
  });

  const footer = await upsertSingleton("fotter", {
    logo: assets.logo,
    titleAr: "إتمام، شريكك لإنجاز قانوني واستشاري أوضح.",
    titleEn: "Etmam, your partner for clearer legal and consulting delivery.",
  });

  const links = [
    ["الرئيسية", "Home", "/"],
    ["من نحن", "About", "/about"],
    ["الخدمات القانونية", "Legal Services", "/legal-services"],
    ["الخدمات الاستشارية", "Consulting Services", "/consulting-services"],
    ["المدونة", "Blog", "/blog"],
    ["تواصل معنا", "Contact", "/contact"],
  ];

  for (const [titleAr, titleEn, url] of links) {
    await upsertByFirstMatch(
      "fastLink",
      { url, fotterId: footer.id },
      {
        titleAr,
        titleEn,
        url,
        fotterId: footer.id,
      },
      {
        titleAr,
        titleEn,
        url,
      }
    );
  }

  const socials = [
    {
      icon: assets.socialWhatsApp,
      url: "https://wa.me/966550000000",
    },
    {
      icon: assets.socialLinkedIn,
      url: "https://www.linkedin.com/company/etmam",
    },
    {
      icon: assets.socialX,
      url: "https://x.com/etmam",
    },
  ];

  for (const social of socials) {
    await upsertByFirstMatch(
      "social",
      { url: social.url, fotterId: footer.id },
      {
        ...social,
        fotterId: footer.id,
      },
      social
    );
  }

  const terms = [
    {
      titleAr: "نطاق الخدمة",
      titleEn: "Service Scope",
      order: 1,
      items: [
        [
          "تقدم إتمام خدمات استشارية وتنفيذية حسب النطاق المتفق عليه مع العميل.",
          "Etmam provides advisory and execution services according to the scope agreed with the client.",
        ],
        [
          "أي خدمات إضافية خارج النطاق يتم تسعيرها واعتمادها قبل التنفيذ.",
          "Any additional services outside the scope are priced and approved before execution.",
        ],
      ],
    },
    {
      titleAr: "المستندات والبيانات",
      titleEn: "Documents and Data",
      order: 2,
      items: [
        [
          "يتحمل العميل مسؤولية صحة ودقة البيانات والمستندات التي يزود بها فريق إتمام.",
          "The client is responsible for the accuracy of data and documents provided to Etmam.",
        ],
        [
          "قد يؤدي نقص المستندات أو عدم وضوحها إلى تمديد مدة التنفيذ.",
          "Missing or unclear documents may extend the execution timeline.",
        ],
      ],
    },
    {
      titleAr: "السرية والخصوصية",
      titleEn: "Confidentiality and Privacy",
      order: 3,
      items: [
        [
          "تتعامل إتمام مع بيانات العملاء بسرية ولا تستخدمها إلا لأغراض تقديم الخدمة.",
          "Etmam handles client data confidentially and only uses it to provide the service.",
        ],
        [
          "يتم مشاركة البيانات مع الجهات ذات العلاقة فقط عند الحاجة لإكمال الإجراء.",
          "Data is shared with relevant parties only when needed to complete the procedure.",
        ],
      ],
    },
  ];

  for (const sectionData of terms) {
    const section = await upsertByFirstMatch(
      "termsSection",
      { titleEn: sectionData.titleEn },
      {
        titleAr: sectionData.titleAr,
        titleEn: sectionData.titleEn,
        order: sectionData.order,
      }
    );

    for (const [contentAr, contentEn] of sectionData.items) {
      await upsertByFirstMatch(
        "termsItem",
        { contentEn, sectionId: section.id },
        {
          contentAr,
          contentEn,
          sectionId: section.id,
        }
      );
    }
  }
};

const getSeedCounts = async () => {
  const [
    legalServicesCount,
    consultingCategoriesCount,
    consultingServicesCount,
    blogCategoriesCount,
    blogsCount,
    plansCount,
    offersCount,
    advertsCount,
    partnersCount,
    paymentsCount,
  ] = await Promise.all([
    prisma.legalServices.count(),
    prisma.consultingServicesCategory.count(),
    prisma.consultingServices.count(),
    prisma.category.count(),
    prisma.blog.count(),
    prisma.plans.count(),
    prisma.offers.count(),
    prisma.advertsMent.count(),
    prisma.partenerLogos.count(),
    prisma.payments.count(),
  ]);

  return {
    legalServices: legalServicesCount,
    consultingCategories: consultingCategoriesCount,
    consultingServices: consultingServicesCount,
    blogCategories: blogCategoriesCount,
    blogs: blogsCount,
    plans: plansCount,
    offers: offersCount,
    adverts: advertsCount,
    partners: partnersCount,
    payments: paymentsCount,
  };
};

const seedDefaultContent = async ({ logger = () => {} } = {}) => {
  const assets = await uploadDefaultAssets(logger);

  logger("Saving default website content...");
  await seedHome(assets);
  await seedAbout(assets);
  await seedLegalServices(assets);
  await seedConsultingServices(assets);
  await seedBlogs(assets);
  await seedPlansOffersAndMedia(assets);
  await seedContactFooterAndTerms(assets);

  const counts = await getSeedCounts();

  return {
    uploadedImages: Object.keys(assetDefinitions).length,
    cloudinaryFolder,
    counts,
  };
};

module.exports = {
  seedDefaultContent,
};
