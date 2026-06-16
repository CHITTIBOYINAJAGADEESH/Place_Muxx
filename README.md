# PlaceMux: Campus Placement & RBAC System

PlaceMux is a high-fidelity placement, assessment, and authorization system that connects students, colleges, and companies.

---

## 1. Role-Based Access Control (RBAC) System (Task 9)

This module implements a complete, secure Full Stack Authentication and Role-Based Access Control system using PostgreSQL, JWT, and bcrypt.

### Features
1. **Authentication**: Register and Login with JWT tokens. Access tokens are saved in `localStorage` and automatically expire after **1 hour**. An auto-logout timer is implemented on the frontend.
2. **Roles**: Supports **Admin**, **Instructor**, and **Student** roles.
3. **RBAC Rules**:
   - **Admin**: Full User CRUD capabilities (Create, Read, Update, Delete) and access to the Admin Command Center dashboard.
   - **Instructor**: Access to Instructor Dashboard with welcome card, profile summary, and course widgets.
   - **Student**: Access to Student Dashboard with welcome card, profile summary, and active assessments.
4. **Validation**:
   - Email format checking.
   - Password strength checking (Enforces: 8+ characters, at least 1 uppercase letter, 1 number, and 1 special character).
5. **Interactive UI**: Fully responsive sidebar layout, top navigation bar, modal forms, and visual password strength feedback.

---

### Database Architecture (RBAC)

The system uses three separate PostgreSQL database tables to manage roles, users, and logged-in sessions:
1. **`rbac_roles`**: Stores available authorization roles (`Admin`, `Instructor`, `Student`).
2. **`rbac_users`**: Stores user registration info, bcrypt-hashed passwords, and foreign keys references to roles.
3. **`rbac_user_sessions`**: Logs active sessions and track login/logout timestamps.

---

### REST API Documentation (RBAC)

#### 1. POST `/api/auth/register` (or `/register`)
Registers a new user account with validations.
* **Request Body:**
  ```json
  {
    "full_name": "Jane Doe",
    "email": "jane.doe@example.com",
    "password": "Password123!",
    "role": "Student"
  }
  ```
* **Response:**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": "uuid-string",
      "full_name": "Jane Doe",
      "email": "jane.doe@example.com",
      "role": "Student"
    }
  }
  ```

#### 2. POST `/api/auth/login` (or `/login`)
Logs in a user, signs a JWT (1-hour expiry), and initiates a session.
* **Request Body:**
  ```json
  {
    "email": "jane.doe@example.com",
    "password": "Password123!"
  }
  ```
* **Response:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "jwt-token-string",
      "user": {
        "id": "uuid-string",
        "full_name": "Jane Doe",
        "email": "jane.doe@example.com",
        "role": "Student"
      }
    }
  }
  ```

#### 3. POST `/api/auth/logout`
Logs out the current session and records the logout timestamp in the database.

#### 4. GET `/api/profile` (or `/profile`)
Retrieves the logged-in user's profile information.

#### 5. GET `/api/users` (or `/users`)
*Admin Only*. Retrieves a list of all registered RBAC users.

#### 6. POST `/api/users`
*Admin Only*. Creates a new user profile manually from the Admin dashboard.

#### 7. PUT `/api/users/:id` (or `/users/:id`)
*Admin Only*. Updates a user's name, email, password, or role.

#### 8. DELETE `/api/users/:id` (or `/users/:id`)
*Admin Only*. Deletes a user profile (prevents self-deletion).

#### 9. GET `/api/dashboard/stats` (or `/dashboard/stats`)
Retrieves dashboard stats.
* **Admin Response:**
  ```json
  {
    "success": true,
    "data": {
      "totalUsers": 5,
      "usersByRole": { "Admin": 1, "Instructor": 2, "Student": 2 },
      "recentlyRegisteredUsers": [ ... ],
      "activeSessions": 2
    }
  }
  ```
* **Instructor & Student Response:**
  ```json
  {
    "success": true,
    "data": {
      "welcomeMessage": "Welcome back, Jane Doe!",
      "profileSummary": {
        "full_name": "Jane Doe",
        "email": "jane.doe@example.com",
        "role": "Student"
      }
    }
  }
  ```

---

## 2. Student Learning Analytics Dashboard (Day 8 Module)

This module implements learning analytics for college and academic administrators, displaying student progress velocities, skill maps, and departments.

### Endpoints
- **GET `/api/students`**: List students with filters (`search`, `department`, `skillCategory`).
- **GET `/api/students/:id`**: Student detailed profile card.
- **GET `/api/students/search`**: Search by name or roll number.

---

## Setup & Running Instructions

### 1. Database Configuration
Make sure you have PostgreSQL running. Set up your connection URL in `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/Place_Mux?schema=public"
JWT_SECRET="placemux_jwt_secret_key"
```

### 2. Apply Migrations and Seed Roles
Open a terminal in the `backend/` directory and execute:
```bash
npx prisma db push
npx prisma generate
node src/utils/seedRbac.js
```
To seed the mock students analytics data:
```bash
node seed-analytics.js
```

### 3. Start the Servers
- **Backend Server:**
  ```bash
  cd backend
  npm run dev
  ```
  Runs on port 5000.
- **Frontend Server:**
  ```bash
  cd frontend
  npm run dev
  ```
  Runs on port 5173.

### 4. Experience the Demo
Access `http://localhost:5173` and click the **✨ RBAC Demo** link in the navigation header. 
- Create a student, instructor, or admin user.
- Test login, password checks, dynamic dashboard panels, and the Admin CRUD table.
