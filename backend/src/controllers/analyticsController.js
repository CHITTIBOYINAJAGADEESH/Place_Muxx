"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.searchStudents = exports.getDashboardStats = exports.getStudentById = exports.getStudents = exports.getPublicDepartments = exports.getPublicColleges = void 0;

const database_1 = require("../config/database");
const response_1 = require("../utils/response");

// Helper to get college ID of logged-in college user
const resolveCollegeId = async (req) => {
  if (req.user && req.user.role === 'college') {
    const user = await database_1.prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { pii: true }
    });
    if (user) {
      let college = await database_1.prisma.college.findFirst({ where: { contact_email: user.email } });
      if (!college) {
        college = await database_1.prisma.college.create({
          data: {
            name: user.pii?.full_name || 'PlaceMux Partner College',
            code: 'COL-' + user.id.slice(0, 6).toUpperCase(),
            contact_email: user.email,
            address: user.pii?.address || 'Main Campus',
            website: 'https://placemux.edu'
          }
        });
      }
      return college.id;
    }
  }
  return null;
};

// GET /api/students
const getStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const search = req.query.search || "";
    const department = req.query.department || "";
    const skillCategory = req.query.skillCategory || "";

    const skip = (page - 1) * limit;

    // Build Prisma query condition
    const where = {};

    // Filter by college if user is college admin
    const collegeId = await resolveCollegeId(req);
    if (collegeId) {
      where.college_id = collegeId;
    }

    // Search filter: name, student_id, or email
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { student_id: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ];
    }

    // Department filter
    if (department) {
      where.department = {
        OR: [
          { id: department },
          { name: { contains: department, mode: "insensitive" } },
          { code: { contains: department, mode: "insensitive" } }
        ]
      };
    }

    // Skill category filter
    if (skillCategory) {
      where.skills = {
        some: {
          category: { contains: skillCategory, mode: "insensitive" }
        }
      };
    }

    // Run query in parallel
    const [students, total] = await Promise.all([
      database_1.prisma.student.findMany({
        where,
        include: {
          department: true,
          skills: true
        },
        skip,
        take: limit,
        orderBy: { student_id: "asc" }
      }),
      database_1.prisma.student.count({ where })
    ]);

    (0, response_1.sendSuccess)(res, {
      students,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }, "Students list retrieved successfully");
  } catch (error) {
    console.error("Error in getStudents:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.getStudents = getStudents;

// GET /api/students/:id
const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const where = { id };

    // Filter by college if user is college admin
    const collegeId = await resolveCollegeId(req);
    if (collegeId) {
      where.college_id = collegeId;
    }

    const student = await database_1.prisma.student.findFirst({
      where,
      include: {
        department: true,
        skills: true
      }
    });

    if (!student) {
      (0, response_1.sendError)(res, "Student not found", 404);
      return;
    }

    (0, response_1.sendSuccess)(res, { student }, "Student details retrieved successfully");
  } catch (error) {
    console.error("Error in getStudentById:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.getStudentById = getStudentById;

// GET /api/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const collegeId = await resolveCollegeId(req);
    const studentWhere = collegeId ? { college_id: collegeId } : {};
    const activeStudentWhere = collegeId ? { status: "Active", college_id: collegeId } : { status: "Active" };

    const [totalStudents, activeStudents, completedCoursesAggregate, avgPerformanceAggregate] = await Promise.all([
      database_1.prisma.student.count({ where: studentWhere }),
      database_1.prisma.student.count({ where: activeStudentWhere }),
      database_1.prisma.student.aggregate({
        _sum: { completed_courses: true },
        where: studentWhere
      }),
      database_1.prisma.student.aggregate({
        _avg: { performance_score: true },
        where: studentWhere
      })
    ]);

    const stats = {
      totalStudents,
      activeStudents,
      completedCourses: completedCoursesAggregate._sum.completed_courses || 0,
      avgPerformanceScore: avgPerformanceAggregate._avg.performance_score ? parseFloat(avgPerformanceAggregate._avg.performance_score.toFixed(2)) : 0
    };

    (0, response_1.sendSuccess)(res, stats, "Dashboard stats retrieved successfully");
  } catch (error) {
    console.error("Error in getDashboardStats:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.getDashboardStats = getDashboardStats;

// GET /api/students/search
const searchStudents = async (req, res) => {
  try {
    const query = req.query.query || req.query.q || "";
    const where = {
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { student_id: { contains: query, mode: "insensitive" } }
      ]
    };

    // Filter by college if user is college admin
    const collegeId = await resolveCollegeId(req);
    if (collegeId) {
      where.college_id = collegeId;
    }

    const students = await database_1.prisma.student.findMany({
      where,
      include: {
        department: true,
        skills: true
      },
      take: 10
    });

    (0, response_1.sendSuccess)(res, { students }, "Search results retrieved successfully");
  } catch (error) {
    console.error("Error in searchStudents:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.searchStudents = searchStudents;

// GET /api/public/colleges
const getPublicColleges = async (req, res) => {
  try {
    const colleges = await database_1.prisma.college.findMany({
      where: { is_active: true },
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" }
    });
    (0, response_1.sendSuccess)(res, { colleges }, "Colleges list retrieved successfully");
  } catch (error) {
    console.error("Error in getPublicColleges:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.getPublicColleges = getPublicColleges;

// GET /api/public/departments
const getPublicDepartments = async (req, res) => {
  try {
    const departments = await database_1.prisma.department.findMany({
      select: { id: true, name: true, code: true },
      orderBy: { name: "asc" }
    });
    (0, response_1.sendSuccess)(res, { departments }, "Departments list retrieved successfully");
  } catch (error) {
    console.error("Error in getPublicDepartments:", error);
    (0, response_1.sendError)(res, "Internal server error", 500);
  }
};
exports.getPublicDepartments = getPublicDepartments;
