const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("Starting learning analytics database seed...");

  // 1. Clean up existing Student, Skill, Department tables to avoid duplicates
  await prisma.student.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.department.deleteMany();

  console.log("Cleaned up analytics tables.");

  // 2. Create Departments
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

  // 3. Create Skills
  const skillsData = [
    // Frontend
    { name: "React", category: "Frontend" },
    { name: "Angular", category: "Frontend" },
    { name: "Vue.js", category: "Frontend" },
    { name: "Tailwind CSS", category: "Frontend" },
    { name: "JavaScript (ES6+)", category: "Frontend" },
    // Backend
    { name: "Node.js", category: "Backend" },
    { name: "Express.js", category: "Backend" },
    { name: "Django", category: "Backend" },
    { name: "Spring Boot", category: "Backend" },
    // Database
    { name: "PostgreSQL", category: "Database" },
    { name: "MySQL", category: "Database" },
    { name: "MongoDB", category: "Database" },
    // DevOps & Cloud
    { name: "Docker", category: "DevOps & Cloud" },
    { name: "Kubernetes", category: "DevOps & Cloud" },
    { name: "AWS", category: "DevOps & Cloud" },
    { name: "Git & GitHub", category: "DevOps & Cloud" }
  ];

  const skills = [];
  for (const skill of skillsData) {
    const createdSkill = await prisma.skill.create({ data: skill });
    skills.push(createdSkill);
  }
  console.log(`Created ${skills.length} skills.`);

  // 4. Fetch existing student users to link them
  const studentUsers = await prisma.user.findMany({
    where: { role: 'student' }
  });
  console.log(`Found ${studentUsers.length} existing student users in system.`);

  // 5. Create Students
  const studentsMock = [
    { name: "Aarav Sharma", email: "aarav.sharma@example.edu", phone: "9876543210", student_id: "STU001", performance_score: 92.5, completed_courses: 8, status: "Active" },
    { name: "Priya Nair", email: "priya.nair@example.edu", phone: "9876543211", student_id: "STU002", performance_score: 88.0, completed_courses: 6, status: "Active" },
    { name: "Sandeep Reddy", email: "sandeep.reddy@example.edu", phone: "9876543212", student_id: "STU003", performance_score: 84.5, completed_courses: 5, status: "Active" },
    { name: "Ananya Sen", email: "ananya.sen@example.edu", phone: "9876543213", student_id: "STU004", performance_score: 95.2, completed_courses: 9, status: "Active" },
    { name: "Rohan Das", email: "rohan.das@example.edu", phone: "9876543214", student_id: "STU005", performance_score: 78.4, completed_courses: 4, status: "Active" },
    { name: "Neha Gupta", email: "neha.gupta@example.edu", phone: "9876543215", student_id: "STU006", performance_score: 91.0, completed_courses: 7, status: "Active" },
    { name: "Kabir Singh", email: "kabir.singh@example.edu", phone: "9876543216", student_id: "STU007", performance_score: 72.8, completed_courses: 3, status: "Inactive" },
    { name: "Emily Johnson", email: "emily.j@example.edu", phone: "9876543217", student_id: "STU008", performance_score: 86.4, completed_courses: 6, status: "Active" },
    { name: "Michael Brown", email: "michael.b@example.edu", phone: "9876543218", student_id: "STU009", performance_score: 65.0, completed_courses: 2, status: "Active" },
    { name: "Chloe Davis", email: "chloe.d@example.edu", phone: "9876543219", student_id: "STU010", performance_score: 89.2, completed_courses: 7, status: "Active" },
    { name: "David Miller", email: "david.m@example.edu", phone: "9876543220", student_id: "STU011", performance_score: 77.5, completed_courses: 4, status: "Active" },
    { name: "Sarah Wilson", email: "sarah.w@example.edu", phone: "9876543221", student_id: "STU012", performance_score: 94.0, completed_courses: 8, status: "Active" },
    { name: "Vikram Malhotra", email: "vikram.m@example.edu", phone: "9876543222", student_id: "STU013", performance_score: 82.0, completed_courses: 5, status: "Active" },
    { name: "Kajal Patel", email: "kajal.p@example.edu", phone: "9876543223", student_id: "STU014", performance_score: 85.6, completed_courses: 6, status: "Active" },
    { name: "Devendra Verma", email: "devendra.v@example.edu", phone: "9876543224", student_id: "STU015", performance_score: 69.4, completed_courses: 3, status: "Inactive" },
    { name: "Shalini Murthy", email: "shalini.m@example.edu", phone: "9876543225", student_id: "STU016", performance_score: 90.5, completed_courses: 8, status: "Active" },
    { name: "Rajesh Kannan", email: "rajesh.k@example.edu", phone: "9876543226", student_id: "STU017", performance_score: 74.0, completed_courses: 4, status: "Active" },
    { name: "Tanvi Rao", email: "tanvi.rao@example.edu", phone: "9876543227", student_id: "STU018", performance_score: 87.8, completed_courses: 6, status: "Active" },
    { name: "Abhishek Joshi", email: "abhishek.j@example.edu", phone: "9876543228", student_id: "STU019", performance_score: 83.2, completed_courses: 5, status: "Active" },
    { name: "Meera Deshmukh", email: "meera.d@example.edu", phone: "9876543229", student_id: "STU020", performance_score: 96.8, completed_courses: 10, status: "Active" }
  ];

  // Helper to assign random skills
  const getRandomSkills = (num = 3) => {
    const shuffled = [...skills].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, num);
  };

  // Add students
  for (let i = 0; i < studentsMock.length; i++) {
    const mock = studentsMock[i];
    // Assign department based on round-robin
    const dept = departments[i % departments.length];
    
    // Check if we can link this student to an existing user in the database
    let linkedUserId = null;
    if (i < studentUsers.length) {
      linkedUserId = studentUsers[i].id;
      mock.email = studentUsers[i].email; 
    }

    // Connect skills
    const assignedSkills = getRandomSkills(Math.floor(Math.random() * 4) + 2); // 2 to 5 skills

    await prisma.student.create({
      data: {
        student_id: mock.student_id,
        name: mock.name,
        email: mock.email,
        phone: mock.phone,
        performance_score: mock.performance_score,
        completed_courses: mock.completed_courses,
        status: mock.status,
        department_id: dept.id,
        user_id: linkedUserId,
        skills: {
          connect: assignedSkills.map(s => ({ id: s.id }))
        }
      }
    });
  }

  console.log(`Successfully seeded ${studentsMock.length} student records.`);
  console.log("Seeding complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
