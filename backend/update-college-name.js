const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.college.update({
    where: { id: "6b48d5fd-5d93-4c2c-9bb0-c4193c76e945" },
    data: { name: "Qis College Of Engineering And Technology" }
  });
  console.log("Updated college name to Qis College Of Engineering And Technology successfully");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
