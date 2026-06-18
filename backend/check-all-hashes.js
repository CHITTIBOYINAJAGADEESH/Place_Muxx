const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

const COMMON_PASSWORDS = [
  'PlaceMuxPass123!',
  'Password123',
  'Admin123!',
  'Student123!',
  'Student123',
  'pass123',
  'password'
];

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      role: true,
      password_hash: true,
      is_active: true,
      is_verified: true
    }
  });

  console.log(`Checking ${users.length} users against common passwords...`);
  for (const user of users) {
    let matched = null;
    if (user.password_hash) {
      for (const pwd of COMMON_PASSWORDS) {
        const isMatch = await bcrypt.compare(pwd, user.password_hash);
        if (isMatch) {
          matched = pwd;
          break;
        }
      }
    }
    console.log(`User: ${user.email} | Role: ${user.role} | Active: ${user.is_active} | Verified: ${user.is_verified} | Matched Password: ${matched || 'UNKNOWN'}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
