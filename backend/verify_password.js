const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'chmahendravarma3@gmail.com' }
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

  const isMatch = await bcrypt.compare('PlaceMuxPass123!', user.password_hash);
  console.log("Password 'PlaceMuxPass123!' matches hash?", isMatch);
}

main().catch(console.error).finally(() => prisma.$disconnect());
