"use strict";

const { prisma } = require("../config/database");
const { sendSuccess, sendError, sendCreated } = require("../utils/response");
const { logAudit } = require("../services/auditService");
const bcrypt = require("bcryptjs");

// 1. Fetch dashboard KPI counts
const getRecordStats = async (req, res) => {
  try {
    const [
      studentCount, activeStudents,
      companyCount, activeCompanies,
      jobCount, activeJobs,
      assessmentCount, activeAssessments,
      applicationCount, pendingApps, completedApps
    ] = await Promise.all([
      prisma.student.count(),
      prisma.student.count({ where: { status: "Active" } }),
      prisma.company.count(),
      prisma.company.count({ where: { is_active: true } }),
      prisma.job.count(),
      prisma.job.count({ where: { is_active: true } }),
      prisma.assessment.count(),
      prisma.assessment.count({ where: { is_active: true } }),
      prisma.application.count(),
      prisma.application.count({ where: { status: { in: ["APPLIED", "SHORTLISTED", "INTERVIEWED"] } } }),
      prisma.application.count({ where: { status: { in: ["OFFERED", "REJECTED"] } } }),
    ]);

    const totalRecords = studentCount + companyCount + jobCount + assessmentCount + applicationCount;
    const activeRecords = activeStudents + activeCompanies + activeJobs + activeAssessments;
    const pendingRecords = pendingApps;
    const completedRecords = completedApps;

    sendSuccess(res, {
      totalRecords,
      activeRecords,
      pendingRecords,
      completedRecords,
      details: {
        students: { total: studentCount, active: activeStudents },
        companies: { total: companyCount, active: activeCompanies },
        jobs: { total: jobCount, active: activeJobs },
        assessments: { total: assessmentCount, active: activeAssessments },
        applications: { total: applicationCount, pending: pendingApps, completed: completedApps },
      }
    }, "KPI stats retrieved successfully");
  } catch (error) {
    console.error("Error in getRecordStats:", error);
    sendError(res, "Failed to retrieve KPI stats", 500);
  }
};

// 2. Fetch analytics data for charts
const getAnalyticsData = async (req, res) => {
  try {
    // A. Status Distribution (Applications)
    const appStatusGroup = await prisma.application.groupBy({
      by: ["status"],
      _count: { id: true },
    });
    const statusDistribution = appStatusGroup.map(g => ({
      status: g.status,
      count: g._count.id
    }));

    // B. Category Distribution (Students by Department)
    const deptStudentsGroup = await prisma.student.groupBy({
      by: ["department_id"],
      _count: { id: true }
    });
    const depts = await prisma.department.findMany({
      select: { id: true, name: true, code: true }
    });
    const categoryDistribution = deptStudentsGroup.map(g => {
      const dept = depts.find(d => d.id === g.department_id);
      return {
        category: dept ? dept.code : "Unknown",
        count: g._count.id
      };
    });

    // C. Monthly Creation Trends (Last 6 Months)
    const monthlyTrends = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
      
      const label = startOfMonth.toLocaleString("default", { month: "short", year: "2-digit" });

      const [stuCount, jobCount, appCount] = await Promise.all([
        prisma.student.count({
          where: { created_at: { gte: startOfMonth, lte: endOfMonth } }
        }),
        prisma.job.count({
          where: { created_at: { gte: startOfMonth, lte: endOfMonth } }
        }),
        prisma.application.count({
          where: { applied_at: { gte: startOfMonth, lte: endOfMonth } }
        })
      ]);

      monthlyTrends.push({
        month: label,
        students: stuCount,
        jobs: jobCount,
        applications: appCount
      });
    }

    sendSuccess(res, {
      statusDistribution,
      categoryDistribution,
      monthlyTrends
    }, "Analytics data retrieved successfully");
  } catch (error) {
    console.error("Error in getAnalyticsData:", error);
    sendError(res, "Failed to retrieve analytics data", 500);
  }
};

// 3. List records for a specified entity
const listRecords = async (req, res) => {
  try {
    const { entity } = req.params;
    const page = parseInt(req.query.page || "1", 10);
    const limit = parseInt(req.query.limit || "10", 10);
    const search = req.query.search || "";
    const id = req.query.id || "";
    const status = req.query.status || "";
    const category = req.query.category || "";

    const skip = (page - 1) * limit;
    const where = {};

    if (id) {
      where.id = id;
    }

    let records = [];
    let total = 0;

    if (entity === "students") {
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { student_id: { contains: search, mode: "insensitive" } },
        ];
      }
      if (status) {
        where.status = status;
      }
      if (category) {
        where.department_id = category;
      }

      [records, total] = await Promise.all([
        prisma.student.findMany({
          where,
          include: { department: true, skills: true },
          skip,
          take: limit,
          orderBy: { created_at: "desc" }
        }),
        prisma.student.count({ where })
      ]);

    } else if (entity === "companies") {
      if (search) {
        where.OR = [
          { name: { contains: search, mode: "insensitive" } },
          { industry: { contains: search, mode: "insensitive" } },
          { contact_email: { contains: search, mode: "insensitive" } },
        ];
      }
      if (status) {
        where.is_active = status === "active" || status === "true";
      }
      if (category) {
        where.industry = { contains: category, mode: "insensitive" };
      }

      [records, total] = await Promise.all([
        prisma.company.findMany({
          where,
          skip,
          take: limit,
          orderBy: { created_at: "desc" }
        }),
        prisma.company.count({ where })
      ]);

    } else if (entity === "jobs") {
      if (search) {
        where.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { location: { contains: search, mode: "insensitive" } },
          { company: { name: { contains: search, mode: "insensitive" } } }
        ];
      }
      if (status) {
        where.is_active = status === "active" || status === "true";
      }
      if (category) {
        where.location = { contains: category, mode: "insensitive" };
      }

      [records, total] = await Promise.all([
        prisma.job.findMany({
          where,
          include: { company: true },
          skip,
          take: limit,
          orderBy: { created_at: "desc" }
        }),
        prisma.job.count({ where })
      ]);

    } else if (entity === "assessments") {
      if (search) {
        where.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { domain: { contains: search, mode: "insensitive" } }
        ];
      }
      if (status) {
        where.is_active = status === "active" || status === "true";
      }
      if (category) {
        where.domain = { contains: category, mode: "insensitive" };
      }

      [records, total] = await Promise.all([
        prisma.assessment.findMany({
          where,
          skip,
          take: limit,
          orderBy: { created_at: "desc" }
        }),
        prisma.assessment.count({ where })
      ]);

    } else if (entity === "applications") {
      if (search) {
        where.OR = [
          { user: { pii: { full_name: { contains: search, mode: "insensitive" } } } },
          { user: { email: { contains: search, mode: "insensitive" } } },
          { job: { title: { contains: search, mode: "insensitive" } } }
        ];
      }
      if (status) {
        where.status = status;
      }
      if (category) {
        where.job_id = category;
      }

      [records, total] = await Promise.all([
        prisma.application.findMany({
          where,
          include: {
            user: { include: { pii: true, profile: true } },
            job: { include: { company: true } }
          },
          skip,
          take: limit,
          orderBy: { applied_at: "desc" }
        }),
        prisma.application.count({ where })
      ]);
    } else {
      return sendError(res, `Entity ${entity} is not supported`, 400);
    }

    sendSuccess(res, {
      records,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }, `${entity} retrieved successfully`);
  } catch (error) {
    console.error("Error in listRecords:", error);
    sendError(res, "Failed to retrieve records", 500);
  }
};

// 4. View detailed record by ID
const getRecordById = async (req, res) => {
  try {
    const { entity, id } = req.params;

    let record = null;

    if (entity === "students") {
      record = await prisma.student.findUnique({
        where: { id },
        include: { department: true, skills: true }
      });
    } else if (entity === "companies") {
      record = await prisma.company.findUnique({ where: { id } });
    } else if (entity === "jobs") {
      record = await prisma.job.findUnique({
        where: { id },
        include: { company: true }
      });
    } else if (entity === "assessments") {
      record = await prisma.assessment.findUnique({ where: { id } });
    } else if (entity === "applications") {
      record = await prisma.application.findUnique({
        where: { id },
        include: {
          user: { include: { pii: true, profile: true } },
          job: { include: { company: true } }
        }
      });
    } else {
      return sendError(res, `Entity ${entity} is not supported`, 400);
    }

    if (!record) {
      return sendError(res, `${entity} record not found`, 404);
    }

    sendSuccess(res, record, `${entity} record retrieved successfully`);
  } catch (error) {
    console.error("Error in getRecordById:", error);
    sendError(res, "Failed to retrieve record details", 500);
  }
};

// 5. Create a record
const createRecord = async (req, res) => {
  try {
    const { entity } = req.params;
    const body = req.validatedBody || req.body;

    let createdRecord = null;

    if (entity === "students") {
      const normalizedEmail = body.email.toLowerCase();
      // Create user if not exists
      let user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
      if (!user) {
        const password_hash = await bcrypt.hash("PlaceMuxPass123!", 12);
        user = await prisma.user.create({
          data: {
            email: normalizedEmail,
            password_hash,
            role: "student",
            is_verified: true,
            is_active: true,
            pii: {
              create: {
                full_name: body.name,
                phone: body.phone || null
              }
            },
            profile: {
              create: {
                college_id: body.college_id || null,
                cgpa: parseFloat(body.performance_score / 10) || null,
                skills: []
              }
            }
          }
        });
      }

      createdRecord = await prisma.student.create({
        data: {
          student_id: body.student_id,
          name: body.name,
          email: normalizedEmail,
          phone: body.phone || null,
          status: body.status || "Active",
          performance_score: parseFloat(body.performance_score) || 0,
          completed_courses: parseInt(body.completed_courses) || 0,
          department_id: body.department_id,
          college_id: body.college_id || null,
          user_id: user.id
        },
        include: { department: true }
      });

    } else if (entity === "companies") {
      createdRecord = await prisma.company.create({
        data: {
          name: body.name,
          industry: body.industry || null,
          website: body.website || null,
          contact_email: body.contact_email || null,
          is_active: body.is_active !== undefined ? body.is_active : true
        }
      });

    } else if (entity === "jobs") {
      createdRecord = await prisma.job.create({
        data: {
          company_id: body.company_id,
          title: body.title,
          description: body.description || null,
          requirements: body.requirements || null,
          location: body.location || null,
          salary_min: body.salary_min !== undefined ? parseFloat(body.salary_min) : null,
          salary_max: body.salary_max !== undefined ? parseFloat(body.salary_max) : null,
          expires_at: body.expires_at ? new Date(body.expires_at) : null,
          is_active: body.is_active !== undefined ? body.is_active : true
        },
        include: { company: true }
      });

    } else if (entity === "assessments") {
      createdRecord = await prisma.assessment.create({
        data: {
          title: body.title,
          description: body.description || null,
          domain: body.domain || null,
          duration_minutes: body.duration_minutes !== undefined ? parseInt(body.duration_minutes) : 60,
          is_active: body.is_active !== undefined ? body.is_active : true
        }
      });

    } else if (entity === "applications") {
      // Validate that user exists and is a student
      const user = await prisma.user.findUnique({ where: { id: body.user_id } });
      if (!user) {
        return sendError(res, "Linked user does not exist", 400);
      }

      createdRecord = await prisma.application.create({
        data: {
          user_id: body.user_id,
          job_id: body.job_id,
          status: body.status || "APPLIED"
        },
        include: {
          user: { include: { pii: true } },
          job: { include: { company: true } }
        }
      });
    } else {
      return sendError(res, `Entity ${entity} is not supported`, 400);
    }

    // Write audit log
    await logAudit({
      userId: req.user.userId,
      action: "CRUD_CREATE",
      metadata: { entity, recordId: createdRecord.id, details: body },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"]
    });

    sendCreated(res, createdRecord, `${entity} record created successfully`);
  } catch (error) {
    console.error("Error in createRecord:", error);
    sendError(res, "Failed to create record. Make sure unique fields are not duplicated.", 500);
  }
};

// 6. Update a record
const updateRecord = async (req, res) => {
  try {
    const { entity, id } = req.params;
    const body = req.validatedBody || req.body;

    let updatedRecord = null;

    if (entity === "students") {
      const student = await prisma.student.findUnique({ where: { id } });
      if (!student) {
        return sendError(res, "Student record not found", 404);
      }

      const normalizedEmail = body.email.toLowerCase();

      updatedRecord = await prisma.student.update({
        where: { id },
        data: {
          student_id: body.student_id,
          name: body.name,
          email: normalizedEmail,
          phone: body.phone || null,
          status: body.status,
          performance_score: body.performance_score !== undefined ? parseFloat(body.performance_score) : undefined,
          completed_courses: body.completed_courses !== undefined ? parseInt(body.completed_courses) : undefined,
          department_id: body.department_id,
          college_id: body.college_id || null
        },
        include: { department: true }
      });

      // Keep User and Profile in sync if linked
      if (updatedRecord.user_id) {
        await prisma.user.update({
          where: { id: updatedRecord.user_id },
          data: {
            email: normalizedEmail,
            pii: {
              update: {
                full_name: body.name,
                phone: body.phone || null
              }
            },
            profile: {
              update: {
                college_id: body.college_id || null,
                cgpa: parseFloat(body.performance_score / 10) || null
              }
            }
          }
        });
      }

    } else if (entity === "companies") {
      updatedRecord = await prisma.company.update({
        where: { id },
        data: {
          name: body.name,
          industry: body.industry || null,
          website: body.website || null,
          contact_email: body.contact_email || null,
          is_active: body.is_active
        }
      });

    } else if (entity === "jobs") {
      updatedRecord = await prisma.job.update({
        where: { id },
        data: {
          company_id: body.company_id,
          title: body.title,
          description: body.description || null,
          requirements: body.requirements || null,
          location: body.location || null,
          salary_min: body.salary_min !== undefined ? parseFloat(body.salary_min) : null,
          salary_max: body.salary_max !== undefined ? parseFloat(body.salary_max) : null,
          expires_at: body.expires_at ? new Date(body.expires_at) : null,
          is_active: body.is_active
        },
        include: { company: true }
      });

    } else if (entity === "assessments") {
      updatedRecord = await prisma.assessment.update({
        where: { id },
        data: {
          title: body.title,
          description: body.description || null,
          domain: body.domain || null,
          duration_minutes: body.duration_minutes !== undefined ? parseInt(body.duration_minutes) : undefined,
          is_active: body.is_active
        }
      });

    } else if (entity === "applications") {
      updatedRecord = await prisma.application.update({
        where: { id },
        data: {
          user_id: body.user_id,
          job_id: body.job_id,
          status: body.status
        },
        include: {
          user: { include: { pii: true } },
          job: { include: { company: true } }
        }
      });
    } else {
      return sendError(res, `Entity ${entity} is not supported`, 400);
    }

    // Write audit log
    await logAudit({
      userId: req.user.userId,
      action: "CRUD_UPDATE",
      metadata: { entity, recordId: id, details: body },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"]
    });

    sendSuccess(res, updatedRecord, `${entity} record updated successfully`);
  } catch (error) {
    console.error("Error in updateRecord:", error);
    sendError(res, "Failed to update record", 500);
  }
};

// 7. Delete a record
const deleteRecord = async (req, res) => {
  try {
    const { entity, id } = req.params;

    if (entity === "students") {
      const student = await prisma.student.findUnique({ where: { id } });
      if (!student) {
        return sendError(res, "Student record not found", 404);
      }
      
      await prisma.student.delete({ where: { id } });
      
      // Optionally clean up the User account if it exists
      if (student.user_id) {
        try {
          await prisma.user.delete({ where: { id: student.user_id } });
        } catch (uErr) {
          console.warn(`Could not delete student User account ${student.user_id}:`, uErr.message);
        }
      }

    } else if (entity === "companies") {
      await prisma.company.delete({ where: { id } });
    } else if (entity === "jobs") {
      await prisma.job.delete({ where: { id } });
    } else if (entity === "assessments") {
      await prisma.assessment.delete({ where: { id } });
    } else if (entity === "applications") {
      await prisma.application.delete({ where: { id } });
    } else {
      return sendError(res, `Entity ${entity} is not supported`, 400);
    }

    // Write audit log
    await logAudit({
      userId: req.user.userId,
      action: "CRUD_DELETE",
      metadata: { entity, recordId: id },
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"]
    });

    sendSuccess(res, null, `${entity} record deleted successfully`);
  } catch (error) {
    console.error("Error in deleteRecord:", error);
    sendError(res, "Failed to delete record. It may be referenced by other records.", 500);
  }
};

module.exports = {
  getRecordStats,
  getAnalyticsData,
  listRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
};
