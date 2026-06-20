"use strict";

Object.defineProperty(exports, "__esModule", { value: true });
exports.assessmentSubmitSchema = exports.assessmentGenerateSchema = exports.jobUpdateSchema = exports.jobCreateSchema = exports.profileUpdateSchema = exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.consentSchema = exports.refreshTokenSchema = exports.verifyOTPSchema = exports.loginSchema = exports.registerSchema = void 0;

const zod_1 = require("zod");

exports.registerSchema = zod_1.z.object({
    full_name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: zod_1.z.string().email('Invalid email address'),
    phone: zod_1.z.string().regex(/^\+?[6-9]\d{9}$/, 'Invalid phone number').optional().nullable(),
    password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
    role: zod_1.z.enum(['student', 'instructor', 'admin', 'manager']).default('student'),
});

exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
    college_id: zod_1.z.string().optional().nullable(),
    department_id: zod_1.z.string().optional().nullable(),
});

exports.verifyOTPSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    otp: zod_1.z.string().length(6, 'OTP must be 6 digits'),
    purpose: zod_1.z.enum(['VERIFY', 'LOGIN', 'RESET_PASSWORD']).default('VERIFY'),
});

exports.refreshTokenSchema = zod_1.z.object({
    refresh_token: zod_1.z.string().min(1, 'Refresh token is required'),
});

exports.consentSchema = zod_1.z.object({
    consents: zod_1.z.array(zod_1.z.object({
        consent_type: zod_1.z.enum(['DPDP_PROFILE', 'DPDP_ASSESSMENT', 'DPDP_PROCTORING', 'DPDP_COMMUNICATION']),
        accepted: zod_1.z.boolean(),
    })),
});

exports.forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
});

exports.resetPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    otp: zod_1.z.string().length(6, 'OTP must be 6 digits'),
    new_password: zod_1.z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
});

// Profile validation schema
exports.profileUpdateSchema = zod_1.z.object({
    bio: zod_1.z.string().max(500, 'Bio cannot exceed 500 characters').optional().nullable(),
    skills: zod_1.z.array(zod_1.z.string()).optional(),
    experience_years: zod_1.z.number().int().nonnegative().optional().nullable(),
    linkedin_url: zod_1.z.string().url().or(zod_1.z.string().length(0)).optional().nullable(),
    github_url: zod_1.z.string().url().or(zod_1.z.string().length(0)).optional().nullable(),
    portfolio_url: zod_1.z.string().url().or(zod_1.z.string().length(0)).optional().nullable(),
    cgpa: zod_1.z.number().min(0).max(10).optional().nullable(),
    graduation_year: zod_1.z.number().int().min(1900).max(2100).optional().nullable(),
});

// Job creation/update schema
exports.jobCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Title must be at least 2 characters').max(100),
    description: zod_1.z.string().min(10, 'Description must be at least 10 characters').optional().nullable(),
    requirements: zod_1.z.string().optional().nullable(),
    location: zod_1.z.string().optional().nullable(),
    salary_min: zod_1.z.number().nonnegative().optional().nullable(),
    salary_max: zod_1.z.number().nonnegative().optional().nullable(),
    expires_at: zod_1.z.string().datetime().optional().nullable(),
});

exports.jobUpdateSchema = exports.jobCreateSchema.partial();

// Assessment schemas
exports.assessmentGenerateSchema = zod_1.z.object({
    title: zod_1.z.string().min(2).max(100).optional(),
    questionsCount: zod_1.z.number().int().min(1).max(20).optional(),
});

exports.assessmentSubmitSchema = zod_1.z.object({
    sessionId: zod_1.z.string().uuid('Invalid session ID'),
    answers: zod_1.z.array(zod_1.z.object({
        questionId: zod_1.z.string().uuid('Invalid question ID'),
        answer: zod_1.z.string().min(1, 'Answer cannot be empty'),
    })),
    violations: zod_1.z.object({
        tabSwitches: zod_1.z.number().nonnegative().optional(),
        faceNotDetectedCount: zod_1.z.number().nonnegative().optional(),
        multipleFacesCount: zod_1.z.number().nonnegative().optional(),
    }).optional(),
});

// Student CRUD schemas
exports.studentCreateSchema = zod_1.z.object({
    student_id: zod_1.z.string().min(2, 'Student ID must be at least 2 characters'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    phone: zod_1.z.string().optional().nullable(),
    department_id: zod_1.z.string().uuid('Invalid department ID'),
    status: zod_1.z.enum(['Active', 'Inactive', 'Placed']).default('Active'),
    performance_score: zod_1.z.number().min(0).max(100).optional().default(0),
    completed_courses: zod_1.z.number().int().nonnegative().optional().default(0),
    college_id: zod_1.z.string().uuid('Invalid college ID').optional().nullable(),
});
exports.studentUpdateSchema = exports.studentCreateSchema.partial();

// Company CRUD schemas
exports.companyCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    industry: zod_1.z.string().optional().nullable(),
    website: zod_1.z.string().url('Invalid URL format').or(zod_1.z.string().length(0)).optional().nullable(),
    contact_email: zod_1.z.string().email('Invalid email address').optional().nullable(),
    is_active: zod_1.z.boolean().optional().default(true),
});
exports.companyUpdateSchema = exports.companyCreateSchema.partial();

// Admin Job CRUD schemas
exports.adminJobCreateSchema = zod_1.z.object({
    company_id: zod_1.z.string().uuid('Invalid company ID'),
    title: zod_1.z.string().min(2, 'Title must be at least 2 characters'),
    description: zod_1.z.string().optional().nullable(),
    requirements: zod_1.z.string().optional().nullable(),
    location: zod_1.z.string().optional().nullable(),
    salary_min: zod_1.z.number().nonnegative().optional().nullable(),
    salary_max: zod_1.z.number().nonnegative().optional().nullable(),
    expires_at: zod_1.z.string().datetime('Invalid ISO datetime').or(zod_1.z.string().length(0)).optional().nullable(),
    is_active: zod_1.z.boolean().optional().default(true),
});
exports.adminJobUpdateSchema = exports.adminJobCreateSchema.partial();

// Assessment CRUD schemas
exports.assessmentCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(2, 'Title must be at least 2 characters'),
    description: zod_1.z.string().optional().nullable(),
    domain: zod_1.z.string().optional().nullable(),
    duration_minutes: zod_1.z.number().int().positive().optional().default(60),
    is_active: zod_1.z.boolean().optional().default(true),
});
exports.assessmentUpdateSchema = exports.assessmentCreateSchema.partial();

// Application CRUD schemas
exports.applicationCreateSchema = zod_1.z.object({
    user_id: zod_1.z.string().uuid('Invalid user ID'),
    job_id: zod_1.z.string().uuid('Invalid job ID'),
    status: zod_1.z.enum(['APPLIED', 'SHORTLISTED', 'INTERVIEWED', 'OFFERED', 'REJECTED']).default('APPLIED'),
});
exports.applicationUpdateSchema = exports.applicationCreateSchema.partial();
