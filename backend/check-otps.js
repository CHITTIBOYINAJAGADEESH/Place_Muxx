const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const otps = await prisma.oTP.findMany({
    take: 10,
    orderBy: { created_at: 'desc' },
    select: {
      id: true,
      user_id: true,
      purpose: true,
      expires_at: true,
      used: true,
      attempts: true,
      created_at: true
    }
  });
  console.log("Latest OTPs:");
  console.log(JSON.stringify(otps, null, 2));
  console.log("Current server time (new Date()):", new Date().toISOString());
}

main().catch(console.error).finally(() => prisma.$disconnect());
