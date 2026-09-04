const { seedDefaultContent } = require("../seed/defaultContent.seed");

const seedDefaultWebsiteContent = async (req, res) => {
  try {
    const result = await seedDefaultContent();

    res.status(200).json({
      success: true,
      message: "Default website content seeded successfully.",
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  seedDefaultWebsiteContent,
};
