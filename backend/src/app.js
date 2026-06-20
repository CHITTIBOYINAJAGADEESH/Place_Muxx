"use strict";

var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });

const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const cookieParser = __importDefault(require("cookie-parser"));

const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const profileRoutes_1 = __importDefault(require("./routes/profileRoutes"));
const chatRoutes_1 = __importDefault(require("./routes/chatRoutes"));
const assessmentRoutes_1 = __importDefault(require("./routes/assessmentRoutes"));
const studentRoutes_1 = __importDefault(require("./routes/studentRoutes"));
const companyRoutes_1 = __importDefault(require("./routes/companyRoutes"));
const collegeRoutes_1 = __importDefault(require("./routes/collegeRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const notificationRoutes_1 = __importDefault(require("./routes/notificationRoutes"));
const analyticsRoutes_1 = __importDefault(require("./routes/analyticsRoutes"));
const userRoutes_1 = __importDefault(require("./routes/userRoutes"));
const dashboardRoutes_1 = __importDefault(require("./routes/dashboardRoutes"));

const errorHandler_1 = require("./middleware/errorHandler");
const config_1 = require("./config/config");
const rateLimiters = require("./security/rateLimiters");

const app = (0, express_1.default)();

// ─── 1. HTTPS Security: Redirect HTTP to HTTPS in Production ─────────────────
app.use((req, res, next) => {
    if (config_1.config.nodeEnv === 'production' && req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(`https://${req.headers.host}${req.url}`);
    }
    next();
});

// ─── 2. Helmet + Content Security Policy (CSP) ──────────────────────────────
app.use((0, helmet_1.default)({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: [
                "'self'", 
                "http://localhost:5000", 
                "ws://localhost:5000", 
                "https://placemux.com", 
                "http://localhost:5173"
            ],
            frameSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: [],
        },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: "same-origin" },
    crossOriginResourcePolicy: { policy: "same-origin" },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: "deny" },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    ieNoOpen: true,
    noSniff: true,
    originAgentCluster: true,
    permittedCrossDomainPolicies: { permittedPolicies: "none" },
    referrerPolicy: { policy: "no-referrer" },
    xssFilter: true,
}));

// ─── 3. Secure CORS ───────────────────────────────────────────────────────────
const allowedOrigins = [
    'http://localhost:5173',
    'https://localhost:5173',
    'http://127.0.0.1:5173',
    'https://127.0.0.1:5173',
    'https://placemux.com'
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        
        const isAllowed = allowedOrigins.includes(origin) || 
            (config_1.config.nodeEnv !== 'production' && (
                origin.startsWith('http://localhost:') || 
                origin.startsWith('https://localhost:') || 
                origin.startsWith('http://127.0.0.1:') || 
                origin.startsWith('https://127.0.0.1:') ||
                /https?:\/\/192\.168\.\d+\.\d+:5173/.test(origin) ||
                /https?:\/\/10\.\d+\.\d+\.\d+:5173/.test(origin) ||
                /https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+:5173/.test(origin)
            ));

        if (isAllowed) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS - Rejecting unknown origin'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
}));

// ─── 7. Global Rate Limiter ──────────────────────────────────────────────────
app.use(rateLimiters.generalLimiter);

// ─── Cookie Parser ────────────────────────────────────────────────────────────
app.use((0, cookieParser.default)());

// ─── Body Parser ──────────────────────────────────────────────────────────────
app.use(express_1.default.json({ limit: '5mb' }));
app.use(express_1.default.urlencoded({ extended: true }));

// ─── Logger ───────────────────────────────────────────────────────────────────
if (config_1.config.nodeEnv !== 'test') {
    app.use((0, morgan_1.default)(config_1.config.nodeEnv === 'production' ? 'combined' : 'dev'));
}

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({
        success: true,
        message: 'PlaceMux API is running securely',
        version: '1.0.0',
        environment: config_1.config.nodeEnv,
        timestamp: new Date().toISOString(),
    });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes_1.default);
app.use('/api', authRoutes_1.default);
app.use('/api/profile', profileRoutes_1.default);
app.use('/api/users', userRoutes_1.default);
app.use('/api/dashboard', dashboardRoutes_1.default);
app.use('/api/assessment', assessmentRoutes_1.default);
app.use('/api/student', studentRoutes_1.default);
app.use('/api/company', companyRoutes_1.default);
app.use('/api/college', collegeRoutes_1.default);
app.use('/api/instructor', collegeRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use('/api/chat', chatRoutes_1.default);
app.use('/api/notifications', notificationRoutes_1.default);
app.use('/api', analyticsRoutes_1.default);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);

exports.default = app;