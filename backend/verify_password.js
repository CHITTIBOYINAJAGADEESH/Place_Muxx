const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'jagadeeshchittiboyina07@gmail.com' }
  });

  if (!user) {
    console.log("User not found!");
    return;
  }

  console.log("User details:", {
    id: user.id,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
    is_verified: user.is_verified,
    password_hash: user.password_hash
  });

  const isMatch = await bcrypt.compare('Password123', user.password_hash);
  console.log("Password 'Password123' matches hash?", isMatch);
}

main().catch(console.error).finally(() => prisma.$disconnect());
