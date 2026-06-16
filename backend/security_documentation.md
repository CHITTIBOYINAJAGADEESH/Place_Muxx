# PlaceMux Security Architecture & Documentation

This document outlines the security architecture implemented in the PlaceMux application, addressing the OWASP Top 10 and securing data workflows.

---

## 1. Threat Model & OWASP Top 10 Mitigations

| Vulnerability Category | Risk / Attack Vector | PlaceMux Defense Mechanism |
| :--- | :--- | :--- |
| **A01:2021-Broken Access Control** | Privilege escalation; accessing another role's endpoints. | Globally enforced `authorize(...roles)` RBAC middleware protecting student, college, company, and admin routes. |
| **A02:2021-Cryptographic Failures** | Eavesdropping; database leaks of plain credentials. | Enforced HTTP → HTTPS redirection, HSTS secure headers, and bcrypt hashing for both passwords and OTP codes before database entry. |
| **A03:2021-Injection** | SQL Injection. | Handled via Prisma ORM parameterized queries. Global Prisma query middleware actively blocks raw (`$queryRaw`/`$executeRaw`) operations. |
| **A04:2021-Insecure Design** | Weak session management; weak OTP generation. | Session lifecycle tracking table (`Session`), cryptographically secure OTPs (6-digit, 5-minute expiry, max 5 failed attempts limit). |
| **A05:2021-Security Misconfiguration**| Overly verbose headers; unsafe CORS policies. | Custom Helmet configuration with zero-trust Content Security Policy (CSP), strict CORS whitelist, and server-side rate limiters. |
| **A06:2021-Vulnerable Components**| Exploitable node packages. | Dependency lockfiles (`package-lock.json`) and active auditing. |
| **A07:2021-Identification & Auth** | Token replay attacks; credential stuffing. | JWT access token (15 mins) combined with a rotated HTTP-only secure cookie refresh token (7 days). Session revocation on logout and password reset. |
| **A08:2021-Software Integrity** | Malicious file uploads. | Multer uploader validating file size (<=5MB), extensions, and MIME types. |
| **A09:2021-Security Logging** | Undetected unauthorized actions. | Standardized Audit Logs tracking: registration, login, logout, OTP, profile edits, role modifications, and assessments. |

---

## 2. HTTPS, Helmet & CSP Configuration
- **HTTPS Enforcement**: In production, the system automatically redirects all HTTP requests to HTTPS via express middleware.
- **HSTS**: Enforces Strict-Transport-Security (`max-age=31536000`, include subdomains, preload).
- **Helmet**: Disables MIME-sniffing, disables caching, disables clickjacking (X-Frame-Options: DENY), and disables XSS injection.
- **Content Security Policy (CSP)**:
  - `defaultSrc: ['self']`
  - `scriptSrc`: Whitelists `'self'`, `'unsafe-inline'`, and official CDNs.
  - `connectSrc`: Restricts network connections to whitelisted API endpoints and WebSockets.

---

## 3. Secure CORS policy
CORS is restricted strictly to authorized client origins:
- `http://localhost:5173` (Development)
- `https://placemux.com` (Production)

*Credentials* are enabled (`credentials: true`), which requires the client to request using `withCredentials` and forbids wildcard origin configurations. Unknown or undefined origins are rejected.

---

## 4. Token Rotation & Session Management
```mermaid
sequenceDiagram
    participant User
    participant App
    participant DB
    User->>App: POST /api/auth/login
    App->>DB: Verify credentials & count active sessions
    App->>App: Generate Access Token (15m) & Refresh Token (7d)
    App->>DB: Save Session (token, IP, device)
    App->>User: Set HttpOnly Cookie (refresh_token) + Return JSON (access_token)
    Note over User,App: Access Token Expires...
    User->>App: POST /api/auth/refresh (Cookie sent automatically)
    App->>DB: Verify & Rotate Refresh Token
    App->>User: Set rotated HttpOnly Cookie + Return new Access Token
```

- **Rotation**: On every token refresh, the database updates the session record with a *new* rotated refresh token. The previous token is invalidated.
- **HTTP-only Cookies**: The refresh token is sent only in an HTTP-only secure cookie, making it inaccessible to client-side scripts (preventing XSS access).
- **Revocation**: Logging out deletes the session from the database and clears the cookie. Password resets wipe all active sessions.

---

## 5. Rate Limiting Limits
To protect against brute-force and DDoS attacks:
- **General APIs**: Max 100 requests per 15 minutes.
- **Authentication APIs**: Max 5 requests per 1 minute window.
- **OTP Verification & Requests**: Max 3 requests per 1 minute window.

---

## 6. PostgreSQL Least-Privilege Role Setup
For production deployment, run the following SQL command block to create a dedicated app database user restricted to DML queries only (no DDL/database modifications permissions):

```sql
-- Connect to the PlaceMux database first
\c Place_Mux;

-- 1. Create the dedicated database user
CREATE USER placemux_app WITH PASSWORD 'your_secure_random_password_here';

-- 2. Grant connection rights to the database
GRANT CONNECT ON DATABASE "Place_Mux" TO placemux_app;

-- 3. Grant schema usage permissions
GRANT USAGE ON SCHEMA public TO placemux_app;

-- 4. Grant read and write DML permissions on current tables
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO placemux_app;

-- 5. Grant read/write permissions automatically on future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO placemux_app;

-- 6. Grant sequence usage for auto-increment keys (if any)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO placemux_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO placemux_app;
```

---

## 7. Audit Log Actions Schema
The system logs events into the `AuditLog` table using the following categories:
- `USER_REGISTERED`: User registers.
- `OTP_SENT`: Verification or reset code issued.
- `OTP_VERIFIED`: Code verified successfully.
- `LOGIN` & `LOGOUT`: Session changes.
- `PROFILE_UPDATED`: Changes to user profile fields.
- `ROLE_CHANGED`: Administrator edits user permissions.
- `ASSESSMENT_STARTED` & `ASSESSMENT_SUBMITTED`: Assessment starts and ends (with scores & proctoring flags).
- `VERIFICATION_APPROVED` & `VERIFICATION_REJECTED`: Administration actions on user verification.
