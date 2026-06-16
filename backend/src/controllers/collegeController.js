"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCollegeReports = exports.removeStudent = exports.addStudent = exports.getCollegePlacements = exports.getCollegeStudents = exports.getCollegeDashboard = void 0;
const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
async function getOrCreateCollege(user) {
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
    return college;
}

// GET /api/college/dashboard
const getCollegeDashboard = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
    if (!user) {
        (0, response_1.sendError)(res, 'Not found', 404);
        return;
    }
    const college = await getOrCreateCollege(user);
    const profiles = await database_1.prisma.profile.findMany({
        where: { user: { role: 'student' }, college_id: college.id },
        include: { user: { include: { pii: true, applications: true } } },
        take: 10,
        orderBy: { created_at: 'desc' },
    });
    const totalStudents = await database_1.prisma.profile.count({
        where: { user: { role: 'student' }, college_id: college.id }
    });
    const placedStudents = await database_1.prisma.profile.count({
        where: {
            user: {
                role: 'student',
                applications: { some: { status: { in: ['OFFERED'] } } }
            },
            college_id: college.id
        }
    });
    const stats = { total_students: totalStudents, verified_students: totalStudents, placed_students: placedStudents };
    (0, response_1.sendSuccess)(res, { college, stats, recent_students: profiles });
};
exports.getCollegeDashboard = getCollegeDashboard;

// GET /api/college/students
const getCollegeStudents = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
    if (!user) {
        (0, response_1.sendError)(res, 'Not found', 404);
        return;
    }
    const college = await getOrCreateCollege(user);
    const students = await database_1.prisma.profile.findMany({
        where: { user: { role: 'student' }, college_id: college.id },
        include: {
            user: {
                include: {
                    pii: true,
                    applications: { include: { job: { include: { company: true } } } },
                },
            },
        },
        orderBy: { created_at: 'desc' },
    });
    (0, response_1.sendSuccess)(res, { students });
};
exports.getCollegeStudents = getCollegeStudents;

// GET /api/college/placements
const getCollegePlacements = async (req, res) => {
    const userId = req.user.userId;
    const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
    if (!user) {
        (0, response_1.sendError)(res, 'Not found', 404);
        return;
    }
    const college = await getOrCreateCollege(user);
    const placements = await database_1.prisma.application.findMany({
        where: {
            status: { in: ['OFFERED'] },
            user: { role: 'student', profile: { college_id: college.id } }
        },
        include: {
            user: { include: { pii: true, profile: true } },
            job: { include: { company: true } },
            offers: true,
        },
        orderBy: { updated_at: 'desc' },
    });
    (0, response_1.sendSuccess)(res, { placements });
};
exports.getCollegePlacements = getCollegePlacements;

const addStudent = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
        if (!user) {
            (0, response_1.sendError)(res, 'College user not found', 404);
            return;
        }
        const college = await getOrCreateCollege(user);

        const { email, password, full_name, phone, cgpa, graduation_year, skills } = req.body;
        if (!email || !password || !full_name) {
            (0, response_1.sendError)(res, 'Email, password, and full_name are required', 400);
            return;
        }

        const existing = await database_1.prisma.user.findUnique({ where: { email } });
        if (existing) {
            (0, response_1.sendError)(res, 'Email already registered', 409);
            return;
        }

        const password_hash = await bcryptjs_1.default.hash(password, 12);
        const newStudent = await database_1.prisma.user.create({
            data: {
                email,
                password_hash,
                role: 'student',
                is_verified: true,
                is_active: true,
                pii: {
                    create: { full_name, phone }
                },
                profile: {
                    create: {
                        college_id: college.id,
                        cgpa: parseFloat(cgpa) || null,
                        graduation_year: parseInt(graduation_year) || null,
                        skills: skills || []
                    }
                },
                verifications: {
                    create: {
                        status: 'APPROVED',
                        verified_by: user.id
                    }
                }
            },
            include: { pii: true, profile: true }
        });

        try {
            const socketService = require("../services/socketService");
            await socketService.createAndSendNotification(newStudent.id, {
                title: "Account Registered by College",
                description: `Your student profile has been registered and verified by ${college.name}.`,
                text: `Your student profile has been registered and verified by ${college.name}.`,
                type: "VERIFICATION"
            });
        } catch (notifErr) {
            console.error("Failed to notify student of registration:", notifErr);
        }

        (0, response_1.sendCreated)(res, newStudent, 'Student registered successfully under your college.');
    } catch (err) {
        console.error("Add student error:", err);
        (0, response_1.sendError)(res, err.message || 'Internal server error', 500);
    }
};
exports.addStudent = addStudent;

const removeStudent = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
        const college = await getOrCreateCollege(user);

        const studentId = req.params.id;
        const studentProfile = await database_1.prisma.profile.findFirst({
            where: { user_id: studentId }
        });
        if (!studentProfile) {
            (0, response_1.sendError)(res, 'Student not found in this college', 404);
            return;
        }

        await database_1.prisma.user.delete({ where: { id: studentId } });

        (0, response_1.sendSuccess)(res, null, 'Student removed successfully.');
    } catch (err) {
        console.error("Remove student error:", err);
        (0, response_1.sendError)(res, err.message || 'Internal server error', 500);
    }
};
exports.removeStudent = removeStudent;

const getCollegeReports = async (req, res) => {
    try {
        const userId = req.user.userId;
        const user = await database_1.prisma.user.findUnique({ where: { id: userId }, include: { pii: true } });
        if (!user) {
            (0, response_1.sendError)(res, 'Not found', 404);
            return;
        }
        const college = await getOrCreateCollege(user);

        const students = await database_1.prisma.profile.findMany({
            where: { user: { role: 'student' }, college_id: college.id },
            include: {
                user: {
                    include: {
                        pii: true,
                        applications: true,
                        assessment_sessions: {
                            where: { is_completed: true, score: { isNot: null } },
                            include: { score: true }
                        }
                    }
                }
            }
        });

        const totalStudents = students.length;
        const placedStudents = students.filter(s => 
            s.user?.applications && s.user.applications.some(app => app.status === 'OFFERED')
        ).length;

        const placementPercentage = totalStudents > 0 ? Math.round((placedStudents / totalStudents) * 100) : 0;

        let totalScoreSum = 0;
        let totalSessionsCount = 0;
        students.forEach(s => {
            if (s.user?.assessment_sessions) {
                s.user.assessment_sessions.forEach(sess => {
                    if (sess.score) {
                        totalScoreSum += sess.score.raw_score;
                        totalSessionsCount++;
                    }
                });
            }
        });
        const averageScore = totalSessionsCount > 0 ? Math.round(totalScoreSum / totalSessionsCount) : 0;

        const topPerformers = students.map(s => {
            const sessions = s.user?.assessment_sessions || [];
            const avg = sessions.length > 0
                ? sessions.reduce((acc, sess) => acc + (sess.score?.raw_score || 0), 0) / sessions.length
                : 0;
            return {
                id: s.user_id,
                full_name: s.user?.pii?.full_name || s.user?.email?.split("@")[0] || 'Student',
                email: s.user?.email || '',
                cgpa: s.cgpa || 0,
                avg_score: Math.round(avg)
            };
        }).sort((a, b) => b.avg_score - a.avg_score || b.cgpa - a.cgpa).slice(0, 5);

        const branches = {};
        students.forEach(s => {
            const branch = s.degree || 'Computer Science';
            if (!branches[branch]) {
                branches[branch] = { total: 0, placed: 0 };
            }
            branches[branch].total++;
            const isPlaced = s.user?.applications && s.user.applications.some(app => app.status === 'OFFERED');
            if (isPlaced) {
                branches[branch].placed++;
            }
        });

        const branchWiseReport = Object.keys(branches).map(bName => ({
            branch: bName,
            total: branches[bName].total,
            placed: branches[bName].placed,
            percentage: Math.round((branches[bName].placed / branches[bName].total) * 100)
        }));

        (0, response_1.sendSuccess)(res, {
            total_students: totalStudents,
            placed_students: placedStudents,
            placement_percentage: placementPercentage,
            average_score: averageScore,
            top_performers: topPerformers,
            branch_wise_report: branchWiseReport
        });
    } catch (err) {
        console.error("Get college reports error:", err);
        (0, response_1.sendError)(res, err.message || 'Internal server error', 500);
    }
};
exports.getCollegeReports = getCollegeReports;
//# sourceMappingURL=collegeController.js.map