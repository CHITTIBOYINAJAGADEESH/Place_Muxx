const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function timeStudentDashboard() {
  const userId = 'fe1fd30f-e6c9-4c16-bcd1-f171aace42b7'; // student user id
  console.log("\nTiming Student Dashboard Queries...");
  
  const start = Date.now();
  
  const startQ1 = Date.now();
  const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { pii: true, profile: true },
  });
  console.log(`- Query User info took: ${Date.now() - startQ1}ms`);

  const startQ2 = Date.now();
  const applications = await prisma.application.findMany({
      where: { user_id: userId },
      include: { job: { include: { company: true } } },
      orderBy: { applied_at: 'desc' },
      take: 5,
  });
  console.log(`- Query Applications took: ${Date.now() - startQ2}ms`);

  const startQ3 = Date.now();
  const assessmentSessions = await prisma.assessmentSession.findMany({
      where: { user_id: userId },
      include: { 
          assessment: true, 
          score: true,
          responses: {
              include: {
                  question: true
              }
          }
      },
      orderBy: { started_at: 'desc' },
      take: 5,
  });
  console.log(`- Query AssessmentSessions took: ${Date.now() - startQ3}ms`);

  const startQ4 = Date.now();
  const total_applications = await prisma.application.count({ where: { user_id: userId } });
  const assessments_taken = await prisma.assessmentSession.count({ where: { user_id: userId, is_completed: true } });
  console.log(`- Query Stats count took: ${Date.now() - startQ4}ms`);
  
  console.log(`Total Student Dashboard DB time: ${Date.now() - start}ms`);
}

async function timeInstructorDashboard() {
  const userId = '4b2ff631-62f0-4bd3-a547-f72d8b34690d'; // instructor user id
  console.log("\nTiming Instructor Dashboard Queries...");
  
  const start = Date.now();
  
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
  
  const college = await prisma.college.findFirst({
    where: { contact_email: user.email }
  });
  if (!college) {
    console.log("College not found for instructor");
    return;
  }
  
  const startQ1 = Date.now();
  const profiles = await prisma.profile.findMany({
      where: { user: { role: 'student' }, college_id: college.id },
      include: { user: { include: { pii: true, applications: true } } },
      take: 10,
      orderBy: { created_at: 'desc' },
  });
  console.log(`- Query Profiles took: ${Date.now() - startQ1}ms`);

  const startQ2 = Date.now();
  const totalStudents = await prisma.profile.count({
      where: { user: { role: 'student' }, college_id: college.id }
  });
  const placedStudents = await prisma.profile.count({
      where: {
          user: {
              role: 'student',
              applications: { some: { status: { in: ['OFFERED'] } } }
          },
          college_id: college.id
      }
  });
  console.log(`- Query Stats count took: ${Date.now() - startQ2}ms`);
  
  console.log(`Total Instructor Dashboard DB time: ${Date.now() - start}ms`);
}

async function timeAdminDashboard() {
  console.log("\nTiming Admin Dashboard Queries...");
  const start = Date.now();
  
  const [totalUsers, activeUsers, totalJobs, totalApplications, totalAssessments, recentUsers, pendingVerifications, recentAuditLogs, activeSessions] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { is_active: true } }),
      prisma.job.count(),
      prisma.application.count(),
      prisma.assessment.count(),
      prisma.user.findMany({
          orderBy: { created_at: 'desc' },
          take: 5,
          include: { pii: true },
      }),
      prisma.verification.count({ where: { status: 'PENDING' } }),
      prisma.auditLog.findMany({
          orderBy: { created_at: 'desc' },
          take: 10,
          include: { user: { include: { pii: true } } },
      }),
      prisma.session.count(),
  ]);
  
  const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: { role: true },
  });
  
  console.log(`Total Admin Dashboard DB time: ${Date.now() - start}ms`);
}

async function main() {
  try {
    await timeStudentDashboard();
    await timeInstructorDashboard();
    await timeAdminDashboard();
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
