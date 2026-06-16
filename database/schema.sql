-- PostgreSQL Schema Definition for Student Learning Analytics Module
-- PlaceMux Sprint Day 8

-- 1. Create Departments Table
CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Skills Table
CREATE TABLE IF NOT EXISTS skills (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Students Table
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(36) PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    department_id VARCHAR(36) REFERENCES departments(id) ON DELETE CASCADE,
    status VARCHAR(50) DEFAULT 'Active',
    performance_score DOUBLE PRECISION DEFAULT 0.0,
    completed_courses INTEGER DEFAULT 0,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create StudentSkills Junction Table (Many-to-Many)
CREATE TABLE IF NOT EXISTS "_StudentSkills" (
    "A" VARCHAR(36) NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    "B" VARCHAR(36) NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY ("A", "B")
);

-- 5. Create Performance Indexes
CREATE INDEX IF NOT EXISTS idx_students_dept ON students(department_id);
CREATE INDEX IF NOT EXISTS idx_student_skills_a ON "_StudentSkills"("A");
CREATE INDEX IF NOT EXISTS idx_student_skills_b ON "_StudentSkills"("B");


-- 6. Insert Sample Departments
INSERT INTO departments (id, name, code) VALUES
('dept-1', 'Computer Science & Engineering', 'CSE') ON CONFLICT (name) DO NOTHING;
INSERT INTO departments (id, name, code) VALUES
('dept-2', 'Information Technology', 'IT') ON CONFLICT (name) DO NOTHING;
INSERT INTO departments (id, name, code) VALUES
('dept-3', 'Electronics & Communication Engineering', 'ECE') ON CONFLICT (name) DO NOTHING;
INSERT INTO departments (id, name, code) VALUES
('dept-4', 'Electrical & Electronics Engineering', 'EEE') ON CONFLICT (name) DO NOTHING;
INSERT INTO departments (id, name, code) VALUES
('dept-5', 'Mechanical Engineering', 'MECH') ON CONFLICT (name) DO NOTHING;


-- 7. Insert Sample Skills
INSERT INTO skills (id, name, category) VALUES
('skill-1', 'React', 'Frontend'),
('skill-2', 'Angular', 'Frontend'),
('skill-3', 'Vue.js', 'Frontend'),
('skill-4', 'Tailwind CSS', 'Frontend'),
('skill-5', 'JavaScript (ES6+)', 'Frontend'),
('skill-6', 'Node.js', 'Backend'),
('skill-7', 'Express.js', 'Backend'),
('skill-8', 'Django', 'Backend'),
('skill-9', 'Spring Boot', 'Backend'),
('skill-10', 'PostgreSQL', 'Database'),
('skill-11', 'MySQL', 'Database'),
('skill-12', 'MongoDB', 'Database'),
('skill-13', 'Docker', 'DevOps & Cloud'),
('skill-14', 'Kubernetes', 'DevOps & Cloud'),
('skill-15', 'AWS', 'DevOps & Cloud'),
('skill-16', 'Git & GitHub', 'DevOps & Cloud')
ON CONFLICT (name) DO NOTHING;


-- 8. Insert Sample Students
INSERT INTO students (id, student_id, name, email, phone, department_id, status, performance_score, completed_courses) VALUES
('stu-1', 'STU001', 'Aarav Sharma', 'aarav.sharma@example.edu', '9876543210', 'dept-1', 'Active', 92.5, 8),
('stu-2', 'STU002', 'Priya Nair', 'priya.nair@example.edu', '9876543211', 'dept-2', 'Active', 88.0, 6),
('stu-3', 'STU003', 'Sandeep Reddy', 'sandeep.reddy@example.edu', '9876543212', 'dept-3', 'Active', 84.5, 5),
('stu-4', 'STU004', 'Ananya Sen', 'ananya.sen@example.edu', '9876543213', 'dept-4', 'Active', 95.2, 9),
('stu-5', 'STU005', 'Rohan Das', 'rohan.das@example.edu', '9876543214', 'dept-5', 'Active', 78.4, 4),
('stu-6', 'STU006', 'Neha Gupta', 'neha.gupta@example.edu', '9876543215', 'dept-1', 'Active', 91.0, 7),
('stu-7', 'STU007', 'Kabir Singh', 'kabir.singh@example.edu', '9876543216', 'dept-2', 'Inactive', 72.8, 3),
('stu-8', 'STU008', 'Emily Johnson', 'emily.j@example.edu', '9876543217', 'dept-3', 'Active', 86.4, 6),
('stu-9', 'STU009', 'Michael Brown', 'michael.b@example.edu', '9876543218', 'dept-4', 'Active', 65.0, 2),
('stu-10', 'STU010', 'Chloe Davis', 'chloe.d@example.edu', '9876543219', 'dept-5', 'Active', 89.2, 7),
('stu-11', 'STU011', 'David Miller', 'david.m@example.edu', '9876543220', 'dept-1', 'Active', 77.5, 4),
('stu-12', 'STU012', 'Sarah Wilson', 'sarah.w@example.edu', '9876543221', 'dept-2', 'Active', 94.0, 8),
('stu-13', 'STU013', 'Vikram Malhotra', 'vikram.m@example.edu', '9876543222', 'dept-3', 'Active', 82.0, 5),
('stu-14', 'STU014', 'Kajal Patel', 'kajal.p@example.edu', '9876543223', 'dept-4', 'Active', 85.6, 6),
('stu-15', 'STU015', 'Devendra Verma', 'devendra.v@example.edu', '9876543224', 'dept-5', 'Inactive', 69.4, 3),
('stu-16', 'STU016', 'Shalini Murthy', 'shalini.m@example.edu', '9876543225', 'dept-1', 'Active', 90.5, 8),
('stu-17', 'STU017', 'Rajesh Kannan', 'rajesh.k@example.edu', '9876543226', 'dept-2', 'Active', 74.0, 4),
('stu-18', 'STU018', 'Tanvi Rao', 'tanvi.rao@example.edu', '9876543227', 'dept-3', 'Active', 87.8, 6),
('stu-19', 'STU019', 'Abhishek Joshi', 'abhishek.j@example.edu', '9876543228', 'dept-4', 'Active', 83.2, 5),
('stu-20', 'STU020', 'Meera Deshmukh', 'meera.d@example.edu', '9876543229', 'dept-5', 'Active', 96.8, 10)
ON CONFLICT (student_id) DO NOTHING;


-- 9. Insert Student Skills relations
INSERT INTO "_StudentSkills" ("A", "B") VALUES
('stu-1', 'skill-1'), ('stu-1', 'skill-5'), ('stu-1', 'skill-6'),
('stu-2', 'skill-4'), ('stu-2', 'skill-5'), ('stu-2', 'skill-7'),
('stu-3', 'skill-10'), ('stu-3', 'skill-11'), ('stu-3', 'skill-12'),
('stu-4', 'skill-1'), ('stu-4', 'skill-6'), ('stu-4', 'skill-13'), ('stu-4', 'skill-15'),
('stu-5', 'skill-8'), ('stu-5', 'skill-16'),
('stu-6', 'skill-2'), ('stu-6', 'skill-5'), ('stu-6', 'skill-16'),
('stu-7', 'skill-3'), ('stu-7', 'skill-5'),
('stu-8', 'skill-1'), ('stu-8', 'skill-9'), ('stu-8', 'skill-16'),
('stu-9', 'skill-5'), ('stu-9', 'skill-11'),
('stu-10', 'skill-4'), ('stu-10', 'skill-5'), ('stu-10', 'skill-12'),
('stu-11', 'skill-5'), ('stu-11', 'skill-7'),
('stu-12', 'skill-1'), ('stu-12', 'skill-5'), ('stu-12', 'skill-6'), ('stu-12', 'skill-13'),
('stu-13', 'skill-10'), ('stu-13', 'skill-13'),
('stu-14', 'skill-8'), ('stu-14', 'skill-16'),
('stu-15', 'skill-5'), ('stu-15', 'skill-11'),
('stu-16', 'skill-1'), ('stu-16', 'skill-4'), ('stu-16', 'skill-5'),
('stu-17', 'skill-9'), ('stu-17', 'skill-16'),
('stu-18', 'skill-2'), ('stu-18', 'skill-5'), ('stu-18', 'skill-6'),
('stu-19', 'skill-5'), ('stu-19', 'skill-12'),
('stu-20', 'skill-1'), ('stu-20', 'skill-6'), ('stu-20', 'skill-10'), ('stu-20', 'skill-13'), ('stu-20', 'skill-15')
ON CONFLICT DO NOTHING;
