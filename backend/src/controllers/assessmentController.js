"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteAssessmentSession = exports.submitAssessment = exports.generateAssessment = void 0;

const database_1 = require("../config/database");
const response_1 = require("../utils/response");
const geminiService_1 = require("../services/geminiService");
const auditService_1 = require("../services/auditService");
const validators = require("../validators");

const generateAssessment = async (req, res) => {
    const userId = req.user.userId;
    
    // Validate request
    const parsed = validators.assessmentGenerateSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    
    const { title, questionsCount } = parsed.data;
    try {
        // Fetch student profile skills
        const profile = await database_1.prisma.profile.findUnique({
            where: { user_id: userId }
        });
        
        const skills = profile?.skills || [];
        const count = questionsCount || 5;
        
        // Generate MCQs using Gemini service
        const mcqs = await (0, geminiService_1.generateMCQs)(skills, count);
        
        // Create an Assessment in DB
        const assessmentTitle = title || (skills.length > 0 ? `${skills[0]} Skill Certification` : "General Core Engineering Assessment");
        const assessment = await database_1.prisma.assessment.create({
            data: {
                title: assessmentTitle,
                duration_minutes: mcqs.length, // Dynamic duration: 1 min per question
                questions: {
                    create: mcqs.map(q => ({
                        text: q.text,
                        options: q.options,
                        correct_answer: q.correct_answer,
                        domain: q.domain || "Technical"
                    }))
                }
            },
            include: { questions: true }
        });
        
        // Create Assessment Session
        const session = await database_1.prisma.assessmentSession.create({
            data: {
                user_id: userId,
                assessment_id: assessment.id,
                started_at: new Date(),
                is_completed: false
            }
        });
        
        // Return assessment questions without showing correct answers
        const formattedQuestions = assessment.questions.map(q => ({
            id: q.id,
            text: q.text,
            options: q.options,
            domain: q.domain
        }));

        // Log audit event
        await (0, auditService_1.logAudit)({
            userId,
            action: 'ASSESSMENT_STARTED',
            metadata: { assessmentId: assessment.id, sessionId: session.id },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });
        
        (0, response_1.sendSuccess)(res, {
            sessionId: session.id,
            assessment: {
                id: assessment.id,
                title: assessment.title,
                duration: assessment.duration_minutes,
                questions: formattedQuestions
            }
        }, "Assessment container initialized successfully.");
    } catch (err) {
        console.error("Error generating assessment:", err);
        (0, response_1.sendError)(res, err.message || "Failed to generate assessment questions", 500);
    }
};
exports.generateAssessment = generateAssessment;

const submitAssessment = async (req, res) => {
    // Validate submission request
    const parsed = validators.assessmentSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, response_1.sendError)(res, 'Validation failed', 422, parsed.error.flatten());
        return;
    }
    
    const { sessionId, answers, violations } = parsed.data;
    
    try {
        const session = await database_1.prisma.assessmentSession.findUnique({
            where: { id: sessionId },
            include: {
                assessment: {
                    include: { questions: true }
                }
            }
        });
        
        if (!session) {
            (0, response_1.sendError)(res, "Assessment session not found", 404);
            return;
        }
        
        if (session.is_completed) {
            (0, response_1.sendError)(res, "Assessment already submitted", 400);
            return;
        }
        
        let correctCount = 0;
        const questions = session.assessment.questions;
        const responsesData = [];
        
        for (const q of questions) {
            const userAnswerObj = answers.find(a => a.questionId === q.id);
            const isCorrect = userAnswerObj ? userAnswerObj.answer === q.correct_answer : false;
            if (isCorrect) correctCount++;
            
            responsesData.push({
                session_id: sessionId,
                user_id: session.user_id,
                question_id: q.id,
                answer: userAnswerObj ? userAnswerObj.answer : "",
                is_correct: isCorrect
            });
        }
        
        // Create responses
        await database_1.prisma.response.createMany({
            data: responsesData
        });
        
        const scorePercentage = (correctCount / questions.length) * 100;
        
        // Create Score
        const score = await database_1.prisma.score.create({
            data: {
                session_id: sessionId,
                raw_score: scorePercentage
            }
        });
        
        // Update Session with completion timestamp
        await database_1.prisma.assessmentSession.update({
            where: { id: sessionId },
            data: {
                is_completed: true,
                ended_at: new Date()
            }
        });

        // Log audit event
        await (0, auditService_1.logAudit)({
            userId: session.user_id,
            action: 'ASSESSMENT_SUBMITTED',
            metadata: { 
                assessmentId: session.assessment_id, 
                sessionId, 
                score: scorePercentage, 
                violations: violations || {} 
            },
            ipAddress: req.ip,
            userAgent: req.headers['user-agent']
        });
        
        (0, response_1.sendSuccess)(res, {
            score: correctCount,
            total: questions.length,
            percentage: scorePercentage,
            passed: scorePercentage >= 60,
            violations: violations || {}
        }, "Assessment graded and saved successfully.");
    } catch (err) {
        console.error("Error submitting assessment:", err);
        (0, response_1.sendError)(res, err.message || "Failed to process submission", 500);
    }
};
exports.submitAssessment = submitAssessment;

const deleteAssessmentSession = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.userId;
    try {
        const session = await database_1.prisma.assessmentSession.findUnique({
            where: { id }
        });
        if (!session) {
            (0, response_1.sendError)(res, "Assessment session not found", 404);
            return;
        }
        if (session.user_id !== userId) {
            (0, response_1.sendError)(res, "Unauthorized", 403);
            return;
        }

        await database_1.prisma.$transaction([
            database_1.prisma.score.deleteMany({ where: { session_id: id } }),
            database_1.prisma.response.deleteMany({ where: { session_id: id } }),
            database_1.prisma.assessmentSession.delete({ where: { id } })
        ]);

        (0, response_1.sendSuccess)(res, null, "Assessment history deleted successfully.");
    } catch (err) {
        console.error("Error deleting assessment session:", err);
        (0, response_1.sendError)(res, err.message || "Failed to delete assessment session", 500);
    }
};
exports.deleteAssessmentSession = deleteAssessmentSession;
