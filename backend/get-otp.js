const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Please provide email");
    process.exit(1);
  }
  const user = await prisma.user.findUnique({
    where: { email }
  });
  if (!user) {
    console.error("User not found");
    process.exit(1);
  }
  const otp = await prisma.oTP.findFirst({
    where: { user_id: user.id },
    orderBy: { created_at: 'desc' }
  });
  if (!otp) {
    console.error("No OTP found");
    process.exit(1);
  }
  console.log(otp.code);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
}).finally(() => prisma.$disconnect());
