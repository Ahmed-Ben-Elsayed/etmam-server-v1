const { configDotenv } = require("dotenv");
configDotenv();

const prisma = require("../src/config");
const { seedDefaultContent } = require("../src/seed/defaultContent.seed");

const run = async () => {
  const result = await seedDefaultContent({
    logger: (message) => console.log(message),
  });

  console.log("Default website content seeded successfully.");
  console.log(JSON.stringify(result, null, 2));
};

run()
  .catch((error) => {
    console.error("Failed to seed default website content:");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
