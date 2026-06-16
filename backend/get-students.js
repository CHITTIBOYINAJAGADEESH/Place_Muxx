const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const students = await prisma.profile.findMany({
    where: { user: { role: 'student' } },
    include: {
      user: {
        include: {
          pii: true
        }
      }
    }
  });
  console.log(JSON.stringify(students, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
