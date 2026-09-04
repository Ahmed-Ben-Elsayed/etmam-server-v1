const prisma = require("../config");

const allowedStatusCodes = [301, 302];
const supportedLocales = new Set(["ar", "en"]);

const decodePath = (value) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const normalizeSourcePath = (value) => {
  if (!value || typeof value !== "string") return "";

  let sourcePath = value.trim();

  try {
    if (/^https?:\/\//i.test(sourcePath)) {
      sourcePath = new URL(sourcePath).pathname;
    }
  } catch {
    return "";
  }

  sourcePath = sourcePath.split("#")[0].split("?")[0].trim();
  sourcePath = decodePath(sourcePath);

  if (!sourcePath.startsWith("/")) {
    sourcePath = `/${sourcePath}`;
  }

  sourcePath = sourcePath.replace(/\/{2,}/g, "/");

  if (sourcePath.length > 1) {
    sourcePath = sourcePath.replace(/\/+$/, "");
  }

  return sourcePath;
};

const stripLocalePrefix = (pathname) => {
  if (!pathname || typeof pathname !== "string") return "";

  const normalizedPath = normalizeSourcePath(pathname);
  if (!normalizedPath || normalizedPath === "/") return normalizedPath || "";

  const segments = normalizedPath.split("/").filter(Boolean);
  if (segments.length === 0) return "/";

  if (supportedLocales.has(segments[0])) {
    const stripped = `/${segments.slice(1).join("/")}`;
    return stripped === "/" ? "/" : stripped.replace(/\/{2,}/g, "/");
  }

  return normalizedPath;
};

const normalizeRuleSourcePath = (value) => {
  const normalizedPath = normalizeSourcePath(value);
  return stripLocalePrefix(normalizedPath);
};

const findRedirectByPath = async (pathname) => {
  const normalizedPath = normalizeSourcePath(pathname);
  if (!normalizedPath) return null;

  const strippedLocale = stripLocalePrefix(normalizedPath);
  const candidates = new Set([strippedLocale || normalizedPath, normalizedPath]);

  if (strippedLocale && strippedLocale !== "/") {
    supportedLocales.forEach((locale) => {
      candidates.add(`/${locale}${strippedLocale}`);
    });
  } else if (strippedLocale === "/") {
    supportedLocales.forEach((locale) => {
      candidates.add(`/${locale}`);
    });
  }

  for (const sourcePath of candidates) {
    const redirect = await prisma.redirectRule.findFirst({
      where: {
        sourcePath,
        isActive: true
      }
    });

    if (redirect) {
      return redirect;
    }
  }

  return null;
};

const normalizeTargetUrl = (value) => {
  if (!value || typeof value !== "string") return "";

  const targetUrl = value.trim();

  if (targetUrl.startsWith("/")) {
    const [withoutHash, hash = ""] = targetUrl.split("#");
    const [pathname, search = ""] = withoutHash.split("?");
    const normalizedPath = stripLocalePrefix(normalizeSourcePath(pathname));

    if (!normalizedPath) {
      return "";
    }

    return `${normalizedPath}${search ? `?${search}` : ""}${hash ? `#${hash}` : ""}`;
  }

  try {
    const url = new URL(targetUrl);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return targetUrl;
    }
  } catch {
    return "";
  }

  return "";
};

const parseStatusCode = (value) => {
  const statusCode = Number(value || 302);
  return allowedStatusCodes.includes(statusCode) ? statusCode : null;
};

const parseBoolean = (value, fallback = true) => {
  if (value === undefined) return fallback;
  if (value === true || value === "true") return true;
  if (value === false || value === "false") return false;
  return fallback;
};

const buildRedirectData = (body, existing = {}) => {
  const sourcePath = body.sourcePath !== undefined
    ? normalizeRuleSourcePath(body.sourcePath)
    : existing.sourcePath;
  const targetUrl = body.targetUrl !== undefined
    ? normalizeTargetUrl(body.targetUrl)
    : existing.targetUrl;
  const statusCode = body.statusCode !== undefined
    ? parseStatusCode(body.statusCode)
    : existing.statusCode || 302;

  if (!sourcePath) {
    return { error: "Source path is required." };
  }

  if (!targetUrl) {
    return { error: "Target URL must start with / or be a valid http(s) URL." };
  }

  if (!statusCode) {
    return { error: "Status code must be 301 or 302." };
  }

  if (targetUrl.startsWith("/") && normalizeRuleSourcePath(targetUrl) === sourcePath) {
    return { error: "Source path and target URL cannot be the same." };
  }

  return {
    data: {
      sourcePath,
      targetUrl,
      statusCode,
      isActive: parseBoolean(body.isActive, existing.isActive ?? true),
      notes: body.notes !== undefined ? body.notes || null : existing.notes || null
    }
  };
};

const handlePrismaError = (err, res) => {
  if (err.code === "P2002") {
    return res.status(409).json({
      success: false,
      message: "A redirect already exists for this source path."
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message
  });
};

const resolveRedirect = async (req, res) => {
  try {
    const sourcePath = normalizeSourcePath(req.query.path);

    if (!sourcePath) {
      return res.status(400).json({
        success: false,
        message: "Path query parameter is required."
      });
    }

    const redirect = await findRedirectByPath(sourcePath);

    if (!redirect) {
      return res.status(404).json({
        success: false,
        message: "Redirect not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...redirect,
        sourcePath: normalizeRuleSourcePath(redirect.sourcePath),
        targetUrl: normalizeTargetUrl(redirect.targetUrl)
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const getRedirects = async (req, res) => {
  try {
    const redirects = await prisma.redirectRule.findMany({
      orderBy: { updatedAt: "desc" }
    });

    return res.status(200).json({
      success: true,
      data: redirects.map((redirect) => ({
        ...redirect,
        sourcePath: normalizeRuleSourcePath(redirect.sourcePath),
        targetUrl: normalizeTargetUrl(redirect.targetUrl)
      }))
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

const createRedirect = async (req, res) => {
  try {
    const { data, error } = buildRedirectData(req.body);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const redirect = await prisma.redirectRule.create({ data });

    return res.status(201).json({
      success: true,
      data: redirect
    });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Redirect not found."
      });
    }

    return handlePrismaError(err, res);
  }
};

const updateRedirect = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid redirect id."
      });
    }

    const existing = await prisma.redirectRule.findUnique({ where: { id } });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Redirect not found."
      });
    }

    const { data, error } = buildRedirectData(req.body, existing);

    if (error) {
      return res.status(400).json({ success: false, message: error });
    }

    const redirect = await prisma.redirectRule.update({
      where: { id },
      data
    });

    return res.status(200).json({
      success: true,
      data: redirect
    });
  } catch (err) {
    if (err.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Redirect not found."
      });
    }

    return handlePrismaError(err, res);
  }
};

const deleteRedirect = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid redirect id."
      });
    }

    await prisma.redirectRule.delete({ where: { id } });

    return res.status(200).json({
      success: true,
      message: "Redirect deleted successfully."
    });
  } catch (err) {
    return handlePrismaError(err, res);
  }
};

module.exports = {
  resolveRedirect,
  getRedirects,
  createRedirect,
  updateRedirect,
  deleteRedirect
};
