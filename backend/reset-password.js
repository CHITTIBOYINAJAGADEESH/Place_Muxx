const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const email = "jagadeeshchittiboyina07@gmail.com";
  const newPassword = "Password123";
  const passwordHash = await bcrypt.hash(newPassword, 12);
  
  await prisma.user.update({
    where: { email },
    data: { password_hash: passwordHash }
  });
  console.log(`Password for ${email} successfully reset to ${newPassword}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
