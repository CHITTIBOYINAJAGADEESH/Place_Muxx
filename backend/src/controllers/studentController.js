"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStudentProfile = exports.getStudentProfile = exports.applyJob = exports.getMyApplications = exports.getJobs = exports.getStudentDashboard = void 0;
const database_1 = require("../config/database");
const response_1 = require("../utils/response");
// GET /api/student/dashboard
const getStudentDashboard = async (req, res) => {
    const userId = req.user.userId;
    const [user, applications, assessmentSessions] = await Promise.all([
        database_1.prisma.user.findUnique({
            where: { id: userId },
            include: { pii: true, profile: true },
        }),
        database_1.prisma.application.findMany({
            where: { user_id: userId },
            include: { job: { include: { company: true } } },
            orderBy: { applied_at: 'desc' },
            take: 5,
        }),
        database_1.prisma.assessmentSession.findMany({
            where: { user_id: userId },
            include: { 
                assessment: true, 
                score: true,
            },
            orderBy: { started_at: 'desc' },
            take: 5,
        }),
    ]);
    if (!user) {
        (0, response_1.sendError)(res, 'User not found', 404);
        return;
    }
    (0, response_1.sendSuccess)(res, {
        user: {
            id: user.id,
            email: user.email,
            full_name: user.pii?.full_name,
            is_verified: user.is_verified,
            profile: user.profile,
        },
        stats: {
            total_applications: await database_1.prisma.application.count({ where: { user_id: userId } }),
            assessments_taken: await database_1.prisma.assessmentSession.count({ where: { user_id: userId, is_completed: true } }),
        },
        recent_applications: applications,
        recent_assessments: assessmentSessions,
    });
};
exports.getStudentDashboard = getStudentDashboard;
// GET /api/student/jobs
const getJobs = async (req, res) => {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '10');
        
        // Fetch student's profile to get skills
        const studentProfile = await database_1.prisma.profile.findUnique({
            where: { user_id: userId }
        });
        
        const studentSkills = (studentProfile?.skills || [])
            .map(s => s.trim().toLowerCase())
            .filter(Boolean);

        // Fetch all active jobs to calculate match percentages
        const allActiveJobs = await database_1.prisma.job.findMany({
            where: { is_active: true },
            include: { company: { select: { name: true, industry: true, logo_url: true } } },
            orderBy: { created_at: 'desc' },
        });

        // Filter and map jobs with match percentages
        const filteredJobs = allActiveJobs.map(job => {
            const reqSkills = job.requirements
                ? job.requirements.split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
                : [];
            
            let matchPercentage = 0;
            if (reqSkills.length === 0) {
                // If a job lists no requirements, count it as 100% matched
                matchPercentage = 100;
            } else {
                let matchedCount = 0;
                reqSkills.forEach(req => {
                    const isMatched = studentSkills.some(studentSkill => 
                        studentSkill === req || studentSkill.includes(req) || req.includes(studentSkill)
                    );
                    if (isMatched) {
                        matchedCount++;
                    }
                });
                matchPercentage = Math.round((matchedCount / reqSkills.length) * 100);
            }
            
            return {
                ...job,
                matchPercentage
            };
        }).filter(job => job.matchPercentage > 50);

        const total = filteredJobs.length;
        const skip = (page - 1) * limit;
        const jobs = filteredJobs.slice(skip, skip + limit);

        (0, response_1.sendSuccess)(res, { jobs, total, page, limit });
    } catch (err) {
        console.error("Failed to get student jobs:", err);
        (0, response_1.sendError)(res, "Internal server error", 500);
    }
};
exports.getJobs = getJobs;
// GET /api/student/applications
const getMyApplications = async (req, res) => {
    const userId = req.user.userId;
    const applications = await database_1.prisma.application.findMany({
        where: { user_id: userId },
        include: {
            job: { include: { company: { select: { name: true, logo_url: true } } } },
            offers: true,
        },
        orderBy: { applied_at: 'desc' },
    });
    (0, response_1.sendSuccess)(res, { applications });
};
exports.getMyApplications = getMyApplications;
// POST /api/student/apply/:jobId
const applyJob = async (req, res) => {
    const userId = req.user.userId;
    const { jobId } = req.params;
    const job = await database_1.prisma.job.findUnique({ where: { id: jobId } });
    if (!job || !job.is_active) {
        (0, response_1.sendError)(res, 'Job not found or closed', 404);
        return;
    }
    const existing = await database_1.prisma.application.findFirst({ where: { user_id: userId, job_id: jobId } });
    if (existing) {
        (0, response_1.sendError)(res, 'Already applied to this job', 409);
        return;
    }
    const application = await database_1.prisma.application.create({
        data: { user_id: userId, job_id: jobId },
        include: { job: { include: { company: true } } },
    });
    try {
        const socketService = require("../services/socketService");
        socketService.createAndSendNotification(userId, {
            title: "Application Submitted",
            description: `You successfully applied to "${application.job.title}" at ${application.job.company.name}.`,
            type: "APPLICATION"
        });
    } catch (e) {
        console.error("Application notification error:", e);
    }
    (0, response_1.sendSuccess)(res, { application }, 'Application submitted successfully!');
};
exports.applyJob = applyJob;
// GET /api/student/profile
const getStudentProfile = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({
        where: { id: userId },
        include: { pii: true, profile: { include: { college: true } }, verifications: true },
    });
    if (!user) {
        (0, response_1.sendError)(res, 'Not found', 404);
        return;
    }
    (0, response_1.sendSuccess)(res, { user });
};
exports.getStudentProfile = getStudentProfile;
// PATCH /api/student/profile
const updateStudentProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { full_name, phone, bio, skills, linkedin_url, github_url, cgpa, graduation_year, college_name, college_id, department_id } = req.body;
        
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            include: { pii: true, profile: true }
        });
        if (!user) {
            (0, response_1.sendError)(res, 'User not found', 404);
            return;
        }
        
        const updates = [];
        if (full_name || phone) {
            updates.push(database_1.prisma.userPII.upsert({
                where: { user_id: userId },
                update: { full_name, phone },
                create: { user_id: userId, full_name: full_name || '', phone },
            }));
        }
        
        let finalCollegeId = college_id || undefined;
        if (!finalCollegeId && college_name !== undefined) {
            const trimmedName = String(college_name).trim();
            if (trimmedName) {
                let college = await database_1.prisma.college.findFirst({
                    where: { name: { equals: trimmedName, mode: 'insensitive' } }
                });
                if (!college) {
                    const code = `COL-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
                    college = await database_1.prisma.college.create({
                        data: {
                            name: trimmedName,
                            code: code,
                            contact_email: `${trimmedName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}@placemux.edu`
                        }
                    });
                }
                finalCollegeId = college.id;
            }
        }
        
        // Update Profile
        if (bio !== undefined || skills !== undefined || linkedin_url !== undefined || github_url !== undefined || cgpa !== undefined || graduation_year !== undefined || finalCollegeId !== undefined) {
            const updateData = { bio, skills, linkedin_url, github_url, cgpa, graduation_year };
            if (finalCollegeId !== undefined) {
                updateData.college_id = finalCollegeId;
            }
            updates.push(database_1.prisma.profile.upsert({
                where: { user_id: userId },
                update: updateData,
                create: { user_id: userId, ...updateData, skills: skills || [] },
            }));
        }
        
        // Sync/Update Student Learning Analytics Record
        const studentIdCode = 'STU-' + userId.slice(0, 6).toUpperCase();
        const studentEmail = user.email;
        const studentName = full_name || user.pii?.full_name || user.email.split('@')[0];
        const studentPhone = phone || user.pii?.phone;
        
        // Find existing student or create
        let existingStudent = await database_1.prisma.student.findUnique({
            where: { email: studentEmail }
        });
        
        if (existingStudent) {
            const studentUpdateData = {
                name: studentName,
                phone: studentPhone,
            };
            if (department_id) studentUpdateData.department_id = department_id;
            if (finalCollegeId) studentUpdateData.college_id = finalCollegeId;
            
            updates.push(database_1.prisma.student.update({
                where: { email: studentEmail },
                data: studentUpdateData
            }));
        } else if (department_id) {
            updates.push(database_1.prisma.student.create({
                data: {
                    student_id: studentIdCode,
                    email: studentEmail,
                    name: studentName,
                    phone: studentPhone,
                    department_id: department_id,
                    college_id: finalCollegeId || null,
                    status: 'Active',
                    user_id: userId
                }
            }));
        }
        
        await Promise.all(updates);
        (0, response_1.sendSuccess)(res, null, 'Profile updated successfully.');
    } catch (err) {
        console.error("Failed to update student profile:", err);
        (0, response_1.sendError)(res, "Internal server error", 500);
    }
};
exports.updateStudentProfile = updateStudentProfile;

const geminiService_1 = require("../services/geminiService");
const getCareerRecommendations = async (req, res) => {
    const userId = req.user.userId;
    try {
        const profile = await database_1.prisma.profile.findUnique({ where: { user_id: userId } });
        const skills = profile?.skills || [];
        const recommendations = await (0, geminiService_1.getCareerRecommendations)(skills);
        (0, response_1.sendSuccess)(res, { recommendations });
    } catch (err) {
        (0, response_1.sendError)(res, "Failed to get AI recommendations", 500);
    }
};
exports.getCareerRecommendations = getCareerRecommendations;
//# sourceMappingURL=studentController.js.map