const uploadToCloudinary = require("../utils/uploadToCloudinary");

const uploadImageToCloudinary = (folder) => {
  return async (req, res, next) => {
    try {
      if (!req.file) {
        return next();
      }

      const uploaded = await uploadToCloudinary(
        req.file.buffer,
        folder
      );

      req.imgUrl = uploaded.secure_url;

      next();
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};

module.exports = uploadImageToCloudinary;