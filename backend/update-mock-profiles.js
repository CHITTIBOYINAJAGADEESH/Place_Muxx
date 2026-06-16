const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const mockData = {
    'mahendrachintharaboina@gmail.com': {
      cgpa: 9.25,
      graduation_year: 2026,
      skills: ['React', 'Node.js', 'PostgreSQL', 'JavaScript', 'HTML/CSS']
    },
    'naveenexpress01@gmail.com': {
      cgpa: 8.80,
      graduation_year: 2026,
      skills: ['Python', 'Django', 'Machine Learning', 'SQL']
    },
    'ayyappathommandru18@gmail.com': {
      cgpa: 8.95,
      graduation_year: 2026,
      skills: ['TypeScript', 'Angular', 'Node.js', 'MongoDB', 'Docker']
    },
    'testarjun_subagent@example.com': {
      cgpa: 8.50,
      graduation_year: 2025,
      skills: ['React', 'Express', 'Tailwind CSS', 'Redux']
    }
  };

  for (const [email, data] of Object.entries(mockData)) {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true }
    });

    if (user) {
      if (user.profile) {
        await prisma.profile.update({
          where: { id: user.profile.id },
          data: {
            cgpa: data.cgpa,
            graduation_year: data.graduation_year,
            skills: data.skills
          }
        });
        console.log(`Updated profile for ${email}`);
      } else {
        await prisma.profile.create({
          data: {
            user_id: user.id,
            cgpa: data.cgpa,
            graduation_year: data.graduation_year,
            skills: data.skills
          }
        });
        console.log(`Created profile for ${email}`);
      }
    } else {
      console.log(`User not found: ${email}`);
    }
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
