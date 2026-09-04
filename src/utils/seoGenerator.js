const slugify = require("slugify");

/**
 * Strips HTML tags from a string.
 */
function stripHtml(html) {
    if (!html) return "";
    return html.replace(/<[^>]*>/g, "");
}

/**
 * Truncates text to a specified length and appends "..." if it was truncated.
 */
function truncateText(text, length = 155) {
    if (!text) return "";
    const clean = stripHtml(text).trim();
    if (clean.length <= length) return clean;
    return clean.slice(0, length).trim() + "...";
}

/**
 * Generates an array of keywords from the title and a set of default keywords.
 */
function generateKeywords(titleAr, titleEn) {
    const defaultAr = ["إتمام", "شركة إتمام", "الإقامة المميزة", "استشارات", "استشارات أعمال"];
    const defaultEn = ["Etmam", "Etmam Company", "premium residency", "consulting", "business consulting"];

    const titleWordsAr = titleAr ? titleAr.split(/\s+/).filter(w => w.length > 2) : [];
    const titleWordsEn = titleEn ? titleEn.split(/\s+/).filter(w => w.length > 2) : [];

    const keywordsAr = [...new Set([...titleWordsAr, ...defaultAr])].join(", ");
    const keywordsEn = [...new Set([...titleWordsEn, ...defaultEn])].join(", ");

    return { keywordsAr, keywordsEn };
}

/**
 * Automatically generates SEO metadata based on input title, description, slug, type, and image.
 */
function generateSeoData({ titleAr, titleEn, descAr, descEn, slug, type, imgUrl }) {
    const siteTitleAr = "إتمام";
    const siteTitleEn = "Etmam";

    const formattedTitleAr = titleAr ? `${titleAr} | ${siteTitleAr}` : siteTitleAr;
    const formattedTitleEn = titleEn ? `${titleEn} | ${siteTitleEn}` : siteTitleEn;

    const descriptionAr = truncateText(descAr);
    const descriptionEn = truncateText(descEn);

    const { keywordsAr, keywordsEn } = generateKeywords(titleAr, titleEn);

    const baseUrl = process.env.FRONTEND_URL || "https://etmam.sa";
    let canonicalUrl = baseUrl;
    if (type && slug) {
        if (type === "blog") {
            canonicalUrl = `${baseUrl}/blog/${slug}`;
        } else if (type === "legal") {
            canonicalUrl = `${baseUrl}/legal-services/${slug}`;
        } else if (type === "consulting") {
            canonicalUrl = `${baseUrl}/consulting-services/${slug}`;
        } else if (type === "consulting-category") {
            canonicalUrl = `${baseUrl}/consulting-services/categories/${slug}`;
        } else if (type === "offer") {
            canonicalUrl = `${baseUrl}/offers/${slug}`;
        }
    } else if (type) {
        canonicalUrl = `${baseUrl}/${type}`;
    }

    return {
        titleAr: formattedTitleAr,
        titleEn: formattedTitleEn,
        descriptionAr,
        descriptionEn,
        keywordsAr,
        keywordsEn,
        canonicalUrl,
        ogImage: imgUrl || "",
        schemaMarkup: "",
        headCode: "",
        bodyCode: "",
        focusKeywordAr: titleAr ? titleAr.split(/\s+/)[0] || "" : "",
        focusKeywordEn: titleEn ? titleEn.split(/\s+/)[0] || "" : "",
        indexable: true
    };
}


/**
 * Merges current SEO data with new auto-generated SEO data, keeping user customizations.
 */
function mergeSeoData(currentSeo, newAutoSeo, oldAutoSeo) {
    if (!currentSeo) return newAutoSeo;
    if (!oldAutoSeo) return { ...newAutoSeo, ...currentSeo };

    const merged = {};
    const fields = [
        "titleAr", "titleEn",
        "descriptionAr", "descriptionEn",
        "keywordsAr", "keywordsEn",
        "canonicalUrl", "ogImage",
        "schemaMarkup", "headCode", "bodyCode",
        "focusKeywordAr", "focusKeywordEn",
        "indexable"
    ];

    for (const field of fields) {
        const currentVal = currentSeo[field];
        const oldVal = oldAutoSeo[field];
        const newVal = newAutoSeo[field];

        if (field === "indexable") {
            const currentBool = currentVal !== false; // default true
            const oldBool = oldVal !== false;
            // If the user modified the indexability status, keep their change
            if (currentBool === oldBool) {
                merged[field] = newVal !== false;
            } else {
                merged[field] = currentVal !== false;
            }
        } else {
            const currentNormalized = currentVal === null || currentVal === undefined ? "" : String(currentVal).trim();
            const oldNormalized = oldVal === null || oldVal === undefined ? "" : String(oldVal).trim();

            // If the current value matches what would have been generated originally,
            // we update it to the new auto-generated value. Otherwise, preserve user customization.
            if (currentNormalized === oldNormalized) {
                merged[field] = newVal || "";
            } else {
                merged[field] = currentVal || "";
            }
        }
    }
    return merged;
}

module.exports = {
    generateSeoData,
    truncateText,
    stripHtml,
    mergeSeoData
};

