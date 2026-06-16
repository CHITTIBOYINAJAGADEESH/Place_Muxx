"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleAIChat = void 0;

const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const geminiService_1 = require("../services/geminiService");

const handleAIChat = async (req, res) => {
    try {
        const { message, history } = req.body;
        if (!message) {
            (0, response_1.sendError)(res, 'Message is required', 400);
            return;
        }

        const userId = req.user.userId;
        const role = req.user.role;

        // Fetch basic user info
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            include: { pii: true }
        });

        if (!user) {
            (0, response_1.sendError)(res, 'User not found', 404);
            return;
        }

        const userName = user.pii?.full_name || user.email.split('@')[0] || "User";

        // Build situational context prompt based on user role
        let systemPrompt = `You are a supportive, helpful, and highly knowledgeable AI Assistant for the PlaceMux placement platform.
You are chatting with a user named ${userName} who is logged into the portal with the role of: "${role}".
Ensure your replies are situational, extremely relevant to their current placement portal data, and concise (keep responses under 3-4 sentences).
Always maintain a professional, mentoring, and supportive tone.
`;

        if (role === 'student') {
            const profile = await database_1.prisma.profile.findUnique({ where: { user_id: userId } });
            const skills = profile?.skills || [];
            const appCount = await database_1.prisma.application.count({ where: { user_id: userId } });
            const testCount = await database_1.prisma.assessmentSession.count({ where: { user_id: userId, is_completed: true } });

            systemPrompt += `\nHere is their current student placement profile & stats on PlaceMux:
- Registered Skills: ${skills.join(', ') || 'None listed yet'}
- Total Job Applications submitted: ${appCount}
- Completed AI Skills Assessments: ${testCount}
- CGPA: ${profile?.cgpa || 'Not provided'}
- Graduation Year: ${profile?.graduation_year || 'Not provided'}

Instructions:
1. Provide guidance on how they can improve their hiring chances.
2. If they ask about jobs, suggest they check out matching roles in their "Jobs" page or apply to existing ones.
3. If they ask about skills/assessments, explain that taking our AI Proctoring assessments verifies their skills and triggers recruiters' matching algorithms.
4. Reference their specific stats if helpful to make the conversation contextual (e.g. noting they've taken ${testCount} assessments).`;

        } else if (role === 'company') {
            const company = await database_1.prisma.company.findFirst({ where: { contact_email: user.email } });
            let activeJobs = 0;
            let totalApps = 0;
            if (company) {
                activeJobs = await database_1.prisma.job.count({ where: { company_id: company.id, is_active: true } });
                totalApps = await database_1.prisma.application.count({ where: { job: { company_id: company.id } } });
            }

            systemPrompt += `\nThey are a Recruiter representative for the company: "${company?.name || 'their registered firm'}".
- Company Industry: ${company?.industry || 'Technology'}
- Active Job Listings: ${activeJobs}
- Total Candidate Applications Received: ${totalApps}

Instructions:
1. Answer queries regarding managing job postings, candidate applications, shortlisting, and assessments.
2. If they ask about finding candidates, point them to the "Candidates" tab where they can search by skills, filter by CGPA/test score, and examine candidate proctoring integrity logs.
3. Reference their active jobs (${activeJobs}) or candidate queue (${totalApps}) when relevant to make the reply situational.`;

        } else if (role === 'college') {
            const college = await database_1.prisma.college.findFirst({ where: { contact_email: user.email } });
            let totalStudents = 0;
            let verifiedStudents = 0;
            if (college) {
                totalStudents = await database_1.prisma.profile.count({ where: { college_id: college.id } });
                verifiedStudents = await database_1.prisma.user.count({
                    where: {
                        role: 'student',
                        is_verified: true,
                        profile: { college_id: college.id }
                    }
                });
            }

            systemPrompt += `\nThey represent the academic institution: "${college?.name || 'their college'}".
- Enrolled Student Profiles on PlaceMux: ${totalStudents}
- Verified Student Records: ${verifiedStudents}

Instructions:
1. Support them on institutional placement cells tasks: tracking students, verifying profiles, or analyzing placement success reports.
2. If they ask about verifying students, explain how they can check their students list and approve registration records.
3. Address their institutional stats (${totalStudents} students, ${verifiedStudents} verified) in replies where applicable.`;

        } else if (role === 'admin') {
            systemPrompt += `\nThey are a Super Administrator of the PlaceMux system.
- Focus: System health, auditing, resolving user verification escalations.
- Instructions: Answer system configuration queries, explaining audit logs, verification queues, and database status. Keep it tech-oriented.`;
        }

        const reply = await (0, geminiService_1.getAIChatResponse)(message, history || [], systemPrompt);
        (0, response_1.sendSuccess)(res, { reply });
    } catch (error) {
        console.error("❌ AI Chat Controller Error:", error);
        (0, response_1.sendError)(res, error.message || 'Internal server error during chat query', 500);
    }
};

exports.handleAIChat = handleAIChat;
