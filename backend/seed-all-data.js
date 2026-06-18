const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log("Starting full database seed for PlaceMux CRUD and Analytics...");

  // 1. Clean up tables in correct dependency order
  console.log("Cleaning up old data...");
  await prisma.offer.deleteMany();
  await prisma.response.deleteMany();
  await prisma.score.deleteMany();
  await prisma.assessmentSession.deleteMany();
  await prisma.question.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.company.deleteMany();
  await prisma.student.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.department.deleteMany();
  console.log("Cleanup complete.");

  // 2. Seed default College if none exists
  let college = await prisma.college.findFirst();
  if (!college) {
    college = await prisma.college.create({
      data: {
        name: "QIS College of Engineering and Technology",
        code: "QISCET",
        address: "Ongole, Andhra Pradesh",
        website: "https://qiscet.edu.in",
        contact_email: "info@qiscet.edu.in",
        is_active: true
      }
    });
    console.log(`Created default college: ${college.name}`);
  } else {
    console.log(`Using existing college: ${college.name}`);
  }

  // 3. Create Departments
  const departmentsData = [
    { name: "Computer Science & Engineering", code: "CSE" },
    { name: "Information Technology", code: "IT" },
    { name: "Electronics & Communication Engineering", code: "ECE" },
    { name: "Electrical & Electronics Engineering", code: "EEE" },
    { name: "Mechanical Engineering", code: "MECH" }
  ];

  const departments = [];
  for (const dept of departmentsData) {
    const createdDept = await prisma.department.create({ data: dept });
    departments.push(createdDept);
  }
  console.log(`Created ${departments.length} departments.`);

  // 4. Create Skills
  const skillsData = [
    { name: "React", category: "Frontend" },
    { name: "Angular", category: "Frontend" },
    { name: "Tailwind CSS", category: "Frontend" },
    { name: "Node.js", category: "Backend" },
    { name: "Express.js", category: "Backend" },
    { name: "PostgreSQL", category: "Database" },
    { name: "MongoDB", category: "Database" },
    { name: "Docker", category: "DevOps & Cloud" },
    { name: "AWS", category: "DevOps & Cloud" },
    { name: "Git & GitHub", category: "DevOps & Cloud" }
  ];

  const skills = [];
  for (const skill of skillsData) {
    const createdSkill = await prisma.skill.create({ data: skill });
    skills.push(createdSkill);
  }
  console.log(`Created ${skills.length} skills.`);

  // Helper to assign random skills
  const getRandomSkills = (num = 3) => {
    const shuffled = [...skills].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
  };

  // 5. Setup existing student users or create new ones
  const targetEmails = [
    "testarjun_subagent@example.com",
    "ayyappathommandru18@gmail.com",
    "mahendrachintharaboina@gmail.com",
    "naveenexpress01@gmail.com"
  ];

  const studentUsers = [];
  const defaultPasswordHash = await bcrypt.hash("Password123", 12);

  for (const email of targetEmails) {
    let user = await prisma.user.findUnique({
      where: { email },
      include: { pii: true, profile: true }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          password_hash: defaultPasswordHash,
          role: "student",
          is_active: true,
          is_verified: true,
          pii: {
            create: {
              full_name: email.split('@')[0].replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase()),
              phone: "98765432" + Math.floor(Math.random() * 90 + 10)
            }
          },
          profile: {
            create: {
              college_id: college.id,
              cgpa: parseFloat((7.5 + Math.random() * 2).toFixed(2)),
              skills: ["React", "Node.js", "Git & GitHub"]
            }
          }
        },
        include: { pii: true, profile: true }
      });
      console.log(`Created new student user: ${email}`);
    } else {
      // Ensure verified and active
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          is_verified: true,
          is_active: true
        },
        include: { pii: true, profile: true }
      });
      console.log(`Using existing student user: ${email}`);
    }
    studentUsers.push(user);
  }

  // 6. Create Students records, distributing created_at over the last 6 months
  const now = new Date();
  const studentsMock = [
    { name: "Arjun Kumar", email: "testarjun_subagent@example.com", phone: "9876543201", student_id: "STU001", performance_score: 88.5, completed_courses: 8, status: "Active", monthOffset: 5 },
    { name: "Ayyappa T", email: "ayyappathommandru18@gmail.com", phone: "9876543202", student_id: "STU002", performance_score: 92.0, completed_courses: 7, status: "Active", monthOffset: 4 },
    { name: "Mahendra C", email: "mahendrachintharaboina@gmail.com", phone: "9876543203", student_id: "STU003", performance_score: 84.5, completed_courses: 6, status: "Active", monthOffset: 3 },
    { name: "Naveen K", email: "naveenexpress01@gmail.com", phone: "9876543204", student_id: "STU004", performance_score: 89.2, completed_courses: 9, status: "Active", monthOffset: 2 },
    { name: "Priya Sharma", email: "priya.sharma@example.edu", phone: "9876543205", student_id: "STU005", performance_score: 95.0, completed_courses: 10, status: "Active", monthOffset: 1 },
    { name: "Siddharth Verma", email: "sid.verma@example.edu", phone: "9876543206", student_id: "STU006", performance_score: 72.4, completed_courses: 4, status: "Inactive", monthOffset: 0 }
  ];

  const students = [];
  for (let i = 0; i < studentsMock.length; i++) {
    const mock = studentsMock[i];
    const dept = departments[i % departments.length];
    const createdDate = new Date(now.getFullYear(), now.getMonth() - mock.monthOffset, 15);

    let linkedUser = studentUsers.find(u => u.email === mock.email);
    let linkedUserId = linkedUser ? linkedUser.id : null;

    const studentRecord = await prisma.student.create({
      data: {
        student_id: mock.student_id,
        name: mock.name,
        email: mock.email,
        phone: mock.phone,
        performance_score: mock.performance_score,
        completed_courses: mock.completed_courses,
        status: mock.status,
        department_id: dept.id,
        college_id: college.id,
        user_id: linkedUserId,
        created_at: createdDate,
        updated_at: createdDate,
        skills: {
          connect: getRandomSkills(3).map(s => ({ id: s.id }))
        }
      }
    });
    students.push(studentRecord);
  }
  console.log(`Seeded ${students.length} Student records.`);

  // 7. Create Companies
  const companiesMock = [
    { name: "Google India", industry: "Technology", website: "https://google.com", contact_email: "careers-india@google.com", is_active: true },
    { name: "Microsoft India", industry: "Technology", website: "https://microsoft.com", contact_email: "careers@microsoft.com", is_active: true },
    { name: "Tata Consultancy Services", industry: "IT Consulting", website: "https://tcs.com", contact_email: "recruitment@tcs.com", is_active: true },
    { name: "Infosys", industry: "IT Services", website: "https://infosys.com", contact_email: "hr@infosys.com", is_active: true },
    { name: "Wipro", industry: "IT Services", website: "https://wipro.com", contact_email: "wipro-jobs@wipro.com", is_active: true }
  ];

  const companies = [];
  for (const c of companiesMock) {
    const company = await prisma.company.create({ data: c });
    companies.push(company);
  }
  console.log(`Seeded ${companies.length} Companies.`);

  // 8. Create Jobs, distributing created_at over the last 6 months
  const jobsMock = [
    { title: "Software Engineer Intern", location: "Bangalore", salary_min: 30000, salary_max: 50000, companyIdx: 0, monthOffset: 5 },
    { title: "Frontend Developer", location: "Hyderabad", salary_min: 50000, salary_max: 80000, companyIdx: 1, monthOffset: 4 },
    { title: "Backend Engineer", location: "Bangalore", salary_min: 60000, salary_max: 100000, companyIdx: 0, monthOffset: 3 },
    { title: "Full Stack Developer", location: "Pune", salary_min: 45000, salary_max: 75000, companyIdx: 2, monthOffset: 2 },
    { title: "Systems Administrator", location: "Chennai", salary_min: 40000, salary_max: 65000, companyIdx: 3, monthOffset: 1 },
    { title: "QA Analyst", location: "Noida", salary_min: 35000, salary_max: 55000, companyIdx: 4, monthOffset: 0 },
    { title: "Data Scientist", location: "Bangalore", salary_min: 80000, salary_max: 130000, companyIdx: 1, monthOffset: 2 },
    { title: "DevOps Engineer", location: "Hyderabad", salary_min: 70000, salary_max: 110000, companyIdx: 2, monthOffset: 1 }
  ];

  const jobs = [];
  for (const j of jobsMock) {
    const company = companies[j.companyIdx];
    const createdDate = new Date(now.getFullYear(), now.getMonth() - j.monthOffset, 10);
    const expiresDate = new Date(createdDate.getTime() + 60 * 24 * 60 * 60 * 1000); // 60 days expiry

    const job = await prisma.job.create({
      data: {
        company_id: company.id,
        title: j.title,
        description: `Exciting opportunity for a ${j.title} to join our team. Must have strong analytical and development skills.`,
        requirements: "Bachelor's degree in CS or equivalent, programming skills, communication skills.",
        location: j.location,
        salary_min: j.salary_min,
        salary_max: j.salary_max,
        is_active: true,
        expires_at: expiresDate,
        created_at: createdDate,
        updated_at: createdDate
      }
    });
    jobs.push(job);
  }
  console.log(`Seeded ${jobs.length} Jobs.`);

  // 9. Create Assessments
  const assessmentsMock = [
    { title: "General Aptitude Test", description: "Logical reasoning and quantitative analysis.", domain: "General Aptitude", duration_minutes: 45 },
    { title: "JavaScript Core Concepts", description: "ES6+, Event loop, Promises, Async/Await.", domain: "Web Development", duration_minutes: 60 },
    { title: "Python & SQL Assessment", description: "Data structures, queries, and coding puzzles.", domain: "Data Analytics", duration_minutes: 60 },
    { title: "System Design & Algorithms", description: "Scalability, microservices, and complexity.", domain: "Software Engineering", duration_minutes: 90 }
  ];

  const assessments = [];
  for (const a of assessmentsMock) {
    const assessment = await prisma.assessment.create({ data: a });
    assessments.push(assessment);
  }
  console.log(`Seeded ${assessments.length} Assessments.`);

  // 10. Create Applications, distributing statuses and applied_at over the last 6 months
  // We will link applications to our 4 student users (whose ids correspond to the prisma User records)
  const applicationsMock = [
    { userIdx: 0, jobIdx: 0, status: "OFFERED", monthOffset: 5 },
    { userIdx: 0, jobIdx: 2, status: "APPLIED", monthOffset: 3 },
    { userIdx: 1, jobIdx: 1, status: "SHORTLISTED", monthOffset: 4 },
    { userIdx: 1, jobIdx: 7, status: "INTERVIEWED", monthOffset: 1 },
    { userIdx: 2, jobIdx: 2, status: "REJECTED", monthOffset: 3 },
    { userIdx: 2, jobIdx: 3, status: "APPLIED", monthOffset: 2 },
    { userIdx: 3, jobIdx: 4, status: "APPLIED", monthOffset: 1 },
    { userIdx: 3, jobIdx: 5, status: "APPLIED", monthOffset: 0 },
    { userIdx: 0, jobIdx: 6, status: "INTERVIEWED", monthOffset: 2 },
    { userIdx: 1, jobIdx: 6, status: "OFFERED", monthOffset: 2 },
    { userIdx: 2, jobIdx: 7, status: "SHORTLISTED", monthOffset: 1 },
    { userIdx: 3, jobIdx: 1, status: "REJECTED", monthOffset: 4 }
  ];

  let appCountCreated = 0;
  for (const app of applicationsMock) {
    const user = studentUsers[app.userIdx];
    const job = jobs[app.jobIdx];
    const appliedDate = new Date(now.getFullYear(), now.getMonth() - app.monthOffset, 20);

    await prisma.application.create({
      data: {
        user_id: user.id,
        job_id: job.id,
        status: app.status,
        applied_at: appliedDate,
        updated_at: appliedDate
      }
    });
    appCountCreated++;
  }
  console.log(`Seeded ${appCountCreated} Application records.`);
  console.log("Database successfully seeded with CRUD and Analytics demo data!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
