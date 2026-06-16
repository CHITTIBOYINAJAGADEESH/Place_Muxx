"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAIChatResponse = exports.getCareerRecommendations = exports.generateMCQs = void 0;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

const callGemini = async (contentsOrPrompt, systemInstruction = "") => {
    if (!GEMINI_API_KEY) {
        console.warn("⚠️ GEMINI_API_KEY is not defined. Using fallbacks.");
        throw new Error("API KEY missing");
    }
    try {
        const contents = typeof contentsOrPrompt === "string"
            ? [{ role: "user", parts: [{ text: contentsOrPrompt }] }]
            : contentsOrPrompt;

        const payload = {
            contents
        };
        if (systemInstruction) {
            payload.systemInstruction = { parts: [{ text: systemInstruction }] };
        }
        
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        
        if (!response.ok) {
            const errBody = await response.text();
            throw new Error(`Gemini API error ${response.status}: ${errBody}`);
        }
        
        const resData = await response.json();
        return resData.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } catch (err) {
        console.error("❌ Gemini Call Failed:", err.message);
        throw err;
    }
};

const generateMCQs = async (skills = [], count = 5) => {
    const skillsString = skills.length > 0 ? skills.join(", ") : "JavaScript, HTML, CSS";
    const prompt = `Generate exactly ${count} multiple-choice questions (MCQs) for a student profile with these skills: ${skillsString}.
Return ONLY a valid raw JSON array of objects without markdown block wraps.
Each object MUST have the following structure:
{
  "text": "Question text here?",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "Option A", // must match exactly one of the options
  "domain": "Skill Area"
}`;
    
    try {
        const responseText = await callGemini(prompt, "You are a senior technical examiner. Output raw JSON arrays only.");
        let cleanText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        const parsed = JSON.parse(cleanText);
        // Ensure uniqueness from Gemini output
        const seen = new Set();
        const uniqueMCQs = [];
        for (const q of parsed) {
            if (!seen.has(q.text)) {
                seen.add(q.text);
                uniqueMCQs.push(q);
            }
        }
        return uniqueMCQs;
    } catch (err) {
        console.log("Using local unique fallback MCQs...");
        const fallbackBase = [
            {
                text: "Which of the following is correct about React components?",
                options: [
                    "They must return a single root element",
                    "They cannot have stateful variables",
                    "They only re-render when page is reloaded",
                    "They must be written as class instances only"
                ],
                correct_answer: "They must return a single root element",
                domain: "React"
            },
            {
                text: "What does the SQL command 'GROUP BY' do?",
                options: [
                    "Groups rows that have the same values into summary rows",
                    "Filters rows based on a specific regex comparison",
                    "Orders the output columns alphabetically",
                    "Joins multiple relational foreign key mappings"
                ],
                correct_answer: "Groups rows that have the same values into summary rows",
                domain: "SQL"
            },
            {
                text: "How do you achieve center alignment inside a CSS Flexbox container?",
                options: [
                    "align-items: center; justify-content: center;",
                    "display: block; float: center;",
                    "text-align: middle; margin: auto;",
                    "position: absolute; center: 50%;"
                ],
                correct_answer: "align-items: center; justify-content: center;",
                domain: "CSS Flexbox"
            },
            {
                text: "Which of the following describes asynchronous execution in JavaScript?",
                options: [
                    "Tasks run concurrently and can execute out-of-order without blocking",
                    "Threads are explicitly spawned for every functional invocation",
                    "Execution is paused on every function line to synchronize threads",
                    "It prevents any user inputs during execution of long-running operations"
                ],
                correct_answer: "Tasks run concurrently and can execute out-of-order without blocking",
                domain: "JavaScript"
            },
            {
                text: "What does the Vite HMR mechanism stand for?",
                options: [
                    "Hot Module Replacement",
                    "High Memory Redirection",
                    "Hypertext Module Rendering",
                    "Host Mode Relocation"
                ],
                correct_answer: "Hot Module Replacement",
                domain: "Vite Tools"
            },
            {
                text: "In the Node.js architecture, which component manages the Event Loop and asynchronous I/O operations?",
                options: [
                    "libuv",
                    "V8 Engine",
                    "npm core module package",
                    "HTTP Parser library"
                ],
                correct_answer: "libuv",
                domain: "NodeJS"
            },
            {
                text: "Which HTTP response status code indicates that a request has succeeded and led to the creation of a resource?",
                options: [
                    "201 Created",
                    "200 OK",
                    "202 Accepted",
                    "204 No Content"
                ],
                correct_answer: "201 Created",
                domain: "HTTP Protocols"
            },
            {
                text: "What is the key difference between Git Merge and Git Rebase?",
                options: [
                    "Rebase rewrites the commit history by applying commits on top of another branch, whereas merge preserves original history with a join commit",
                    "Merge deletes the source branch commits, while rebase duplicates them",
                    "Rebase only works on local commits, while merge can only be run on remote branches",
                    "There is no difference; they are aliases for the same git operation"
                ],
                correct_answer: "Rebase rewrites the commit history by applying commits on top of another branch, whereas merge preserves original history with a join commit",
                domain: "Git Version Control"
            },
            {
                text: "In database design, which of the following is true about a primary key constraint?",
                options: [
                    "It uniquely identifies each row and must contain non-null values",
                    "A table can have multiple primary keys but only one unique index",
                    "It permits duplicate null values but prevents duplicate integers",
                    "It is automatically stored as a flat text file separate from the DB logs"
                ],
                correct_answer: "It uniquely identifies each row and must contain non-null values",
                domain: "PostgreSQL"
            },
            {
                text: "What is the average time complexity of performing a Binary Search on a sorted array of size N?",
                options: [
                    "O(log N)",
                    "O(N)",
                    "O(N log N)",
                    "O(1)"
                ],
                correct_answer: "O(log N)",
                domain: "DSA"
            },
            {
                text: "Which of the following defines a closure in JavaScript?",
                options: [
                    "A function combined with references to its surrounding state (lexical environment)",
                    "A mechanism to close inactive network sockets automatically",
                    "An internal browser engine garbage collector method",
                    "The termination of a script execution due to an uncaught runtime exception"
                ],
                correct_answer: "A function combined with references to its surrounding state (lexical environment)",
                domain: "JavaScript"
            },
            {
                text: "Which HTML5 tag represents independent, self-contained content that could be distributed or reusable?",
                options: [
                    "<article>",
                    "<section>",
                    "<div>",
                    "<aside>"
                ],
                correct_answer: "<article>",
                domain: "HTML"
            },
            {
                text: "In Python, which syntax represents a valid list comprehension squaring even numbers?",
                options: [
                    "[x**2 for x in numbers if x % 2 == 0]",
                    "{x: x**2 for x in numbers if x % 2 == 0}",
                    "[x**2 if x % 2 == 0 in numbers]",
                    "(x**2 for x in numbers if x % 2 == 0)"
                ],
                correct_answer: "[x**2 for x in numbers if x % 2 == 0]",
                domain: "Python"
            },
            {
                text: "What does the MVC pattern stand for in web architecture?",
                options: [
                    "Model-View-Controller",
                    "Module-Vector-Collection",
                    "Map-Variable-Constant",
                    "Metadata-Visualizer-Container"
                ],
                correct_answer: "Model-View-Controller",
                domain: "Architecture"
            },
            {
                text: "What is the main operational difference between a Docker container and a Virtual Machine (VM)?",
                options: [
                    "Containers share the host OS kernel, while VMs run full guest operating systems on hypervisors",
                    "VMs require no virtual disk, whereas containers require a physical disk block",
                    "Containers compile to machine assembly, while VMs compile to bytecode",
                    "Containers are only for frontend frameworks, whereas VMs are for DB systems"
                ],
                correct_answer: "Containers share the host OS kernel, while VMs run full guest operating systems on hypervisors",
                domain: "DevOps"
            },
            {
                text: "Which NoSQL database category does MongoDB belong to?",
                options: [
                    "Document-oriented",
                    "Key-Value store",
                    "Wide-column family store",
                    "Graph database"
                ],
                correct_answer: "Document-oriented",
                domain: "NoSQL Databases"
            },
            {
                text: "What does a SQL LEFT JOIN return?",
                options: [
                    "All rows from the left table, and the matched rows from the right table",
                    "Only the rows with matching keys in both tables",
                    "All rows from the right table, and the matched rows from the left table",
                    "Only the rows that do not have matching values in the other table"
                ],
                correct_answer: "All rows from the left table, and the matched rows from the right table",
                domain: "SQL"
            },
            {
                text: "How is the cleanup function executed in a React useEffect hook?",
                options: [
                    "It runs before the component unmounts and before running the effect again",
                    "It is called once every 5 seconds while the component is mounted",
                    "It is executed only when the user clicks out of the web tab",
                    "It must be invoked manually by calling cleanup()"
                ],
                correct_answer: "It runs before the component unmounts and before running the effect again",
                domain: "React"
            },
            {
                text: "Which CSS property defines explicit grid area placements inside a CSS Grid layout?",
                options: [
                    "grid-template-areas",
                    "grid-gap-columns",
                    "display-areas-grid",
                    "grid-row-index"
                ],
                correct_answer: "grid-template-areas",
                domain: "CSS Grid"
            },
            {
                text: "What is the key difference between HTTP POST and PUT methods?",
                options: [
                    "PUT is idempotent (subsequent identical requests produce the same result), whereas POST is non-idempotent",
                    "POST is only for raw strings, while PUT is for binary files",
                    "PUT requires SSL encryption, while POST is completely plain text",
                    "POST is only supported on REST APIs, whereas PUT is for GraphQL"
                ],
                correct_answer: "PUT is idempotent (subsequent identical requests produce the same result), whereas POST is non-idempotent",
                domain: "HTTP Protocols"
            },
            {
                text: "In Node.js package.json, what is the main purpose of devDependencies?",
                options: [
                    "Packages only needed for local testing, building, and development workflows",
                    "Packages compiled at runtime on production deployments",
                    "Internal Node.js built-in library extensions",
                    "Dependencies that must be loaded globally on the host computer"
                ],
                correct_answer: "Packages only needed for local testing, building, and development workflows",
                domain: "NodeJS"
            },
            {
                text: "What is the key functional difference between Array.prototype.map() and Array.prototype.forEach() in JavaScript?",
                options: [
                    "map returns a new array with transformed elements, while forEach returns undefined and just executes a callback",
                    "forEach runs asynchronously, while map runs synchronously on the main thread",
                    "map can only iterate numbers, whereas forEach iterates objects and arrays",
                    "forEach can mutate immutable arrays, while map cannot"
                ],
                correct_answer: "map returns a new array with transformed elements, while forEach returns undefined and just executes a callback",
                domain: "JavaScript"
            },
            {
                text: "What order description matches a Stack data structure?",
                options: [
                    "Last-In, First-Out (LIFO)",
                    "First-In, First-Out (FIFO)",
                    "Priority-based sorting order",
                    "Random access queue"
                ],
                correct_answer: "Last-In, First-Out (LIFO)",
                domain: "DSA"
            },
            {
                text: "In PostgreSQL, what is the primary benefit of creating an index on a table column?",
                options: [
                    "It speeds up data retrieval queries at the cost of slower insert/update operations",
                    "It encrypts the column data so that it cannot be read without a key",
                    "It automatically normalizes the tables into 3rd Normal Form",
                    "It compresses the storage space used by that specific column"
                ],
                correct_answer: "It speeds up data retrieval queries at the cost of slower insert/update operations",
                domain: "PostgreSQL"
            },
            {
                text: "What does the web security term CSRF stand for?",
                options: [
                    "Cross-Site Request Forgery",
                    "Cross-Source Resource Filter",
                    "Client-Side Resource File",
                    "Common Security Routing Framework"
                ],
                correct_answer: "Cross-Site Request Forgery",
                domain: "Web Security"
            }
        ];

        // Match based on user skills
        let matched = [];
        if (skills && skills.length > 0) {
            matched = fallbackBase.filter(q =>
                skills.some(skill => 
                    q.domain.toLowerCase().includes(skill.toLowerCase()) || 
                    q.text.toLowerCase().includes(skill.toLowerCase())
                )
            );
        }

        // Shuffle matched list
        matched.sort(() => Math.random() - 0.5);

        // Shuffle unmatched list
        const unmatched = fallbackBase.filter(q => !matched.includes(q));
        unmatched.sort(() => Math.random() - 0.5);

        // Combine matched first, then fill in with unmatched
        const combined = [...matched, ...unmatched];

        // Slice to requested count to guarantee uniqueness
        return combined.slice(0, Math.min(count, combined.length));
    }
};
exports.generateMCQs = generateMCQs;

const recCache = {};

const getCareerRecommendations = async (skills = []) => {
    const sortedSkills = [...skills].map(s => s.trim().toLowerCase()).sort();
    const cacheKey = sortedSkills.join(",");
    if (recCache[cacheKey]) {
        console.log(`[Cache Hit] Returning cached career recommendations for: "${cacheKey}"`);
        return recCache[cacheKey];
    }

    const skillsString = skills.length > 0 ? skills.join(", ") : "JavaScript, HTML, CSS";
    const prompt = `Based on the following skills: ${skillsString}, generate exactly 3 career/job roles recommendations.
For each recommendation, give:
1. Title
2. Confidence Score (e.g. 92%)
3. Match Reasoning (1 concise sentence)
4. Recommended Next Skill to learn.
Return ONLY a valid raw JSON array of objects without markdown block wraps.
Format:
[
  { "title": "Role Title", "score": "95%", "reason": "Reason details...", "next_skill": "Next skill name" }
]`;
    try {
        const responseText = await callGemini(prompt, "You are an expert career growth counselor. Output raw JSON arrays only.");
        let cleanText = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
        const result = JSON.parse(cleanText);
        recCache[cacheKey] = result;
        return result;
    } catch (err) {
        const fallback = [
            {
                title: "Frontend Engineer",
                score: "85%",
                reason: `Your skills in ${skillsString} strongly align with modern user interface development workflows.`,
                next_skill: "React Advanced Patterns & TypeScript"
            },
            {
                title: "Fullstack Web Developer",
                score: "70%",
                reason: "You possess core web design foundations. Adding database and routing layers completes your stack.",
                next_skill: "Express.js & Prisma ORM"
            },
            {
                title: "UI Implementation Specialist",
                score: "80%",
                reason: "Your design fidelity capabilities make you perfect for bridging design templates to production assets.",
                next_skill: "Tailwind CSS & Framer Motion"
            }
        ];
        recCache[cacheKey] = fallback;
        return fallback;
    }
};
exports.getCareerRecommendations = getCareerRecommendations;

const parseSystemInstruction = (sysInstruction) => {
    const data = {};
    if (!sysInstruction) return data;
    
    // Parse Name
    const nameMatch = sysInstruction.match(/chatting with a user named (.*?) who is/i);
    if (nameMatch) data.name = nameMatch[1].trim();
    
    // Parse Role
    const roleMatch = sysInstruction.match(/role of: "(.*?)"/i);
    if (roleMatch) data.role = roleMatch[1].trim();
    
    // Parse Student Stats
    const skillsMatch = sysInstruction.match(/- Registered Skills: (.*)/i);
    if (skillsMatch) data.skills = skillsMatch[1].trim();
    
    const appsMatch = sysInstruction.match(/- Total Job Applications submitted: (\d+)/i);
    if (appsMatch) data.apps = parseInt(appsMatch[1]);
    
    const testsMatch = sysInstruction.match(/- Completed AI Skills Assessments: (\d+)/i);
    if (testsMatch) data.tests = parseInt(testsMatch[1]);
    
    const cgpaMatch = sysInstruction.match(/- CGPA: (.*)/i);
    if (cgpaMatch) data.cgpa = cgpaMatch[1].trim();
    
    const gradMatch = sysInstruction.match(/- Graduation Year: (.*)/i);
    if (gradMatch) data.gradYear = gradMatch[1].trim();

    // Parse Company Stats
    const companyMatch = sysInstruction.match(/company: "(.*?)"/i);
    if (companyMatch) data.companyName = companyMatch[1].trim();
    
    const industryMatch = sysInstruction.match(/- Company Industry: (.*)/i);
    if (industryMatch) data.industry = industryMatch[1].trim();
    
    const activeJobsMatch = sysInstruction.match(/- Active Job Listings: (\d+)/i);
    if (activeJobsMatch) data.activeJobs = parseInt(activeJobsMatch[1]);
    
    const totalAppsMatch = sysInstruction.match(/- Total Candidate Applications Received: (\d+)/i);
    if (totalAppsMatch) data.totalApps = parseInt(totalAppsMatch[1]);

    // Parse College Stats
    const collegeMatch = sysInstruction.match(/academic institution: "(.*?)"/i);
    if (collegeMatch) data.collegeName = collegeMatch[1].trim();
    
    const totalStudentsMatch = sysInstruction.match(/- Enrolled Student Profiles on PlaceMux: (\d+)/i);
    if (totalStudentsMatch) data.totalStudents = parseInt(totalStudentsMatch[1]);
    
    const verifiedStudentsMatch = sysInstruction.match(/- Verified Student Records: (\d+)/i);
    if (verifiedStudentsMatch) data.verifiedStudents = parseInt(verifiedStudentsMatch[1]);

    return data;
};

const getSimulatedAIChatResponse = (userMessage, context) => {
    const query = userMessage.toLowerCase().trim();
    
    // 1. General platform support queries (applicable to all roles)
    if (query.includes('password') || query.includes('reset') || query.includes('change') && query.includes('pass')) {
        return `To update your password, navigate to the Settings tab in the sidebar menu. Enter your current password, specify your new password, and click the Update button to save.`;
    }
    
    if (query.includes('profile') || query.includes('settings') || query.includes('edit details') || query.includes('update details')) {
        return `You can edit your profile details by going to the Profile or Settings tab in the sidebar. There you can update your name, email, credentials, and other personal/corporate details.`;
    }

    if (query.includes('proctor') || query.includes('assessment') || query.includes('test') || query.includes('camera') || query.includes('webcam')) {
        if (context.role === 'student') {
            return `Assessments require camera, microphone, and fullscreen permissions. The system monitors for tab switching, forbidden keys, background voice, and multiple faces. Ensure you are in a quiet, well-lit environment.`;
        }
        return `Assessments are secured by AI proctoring, monitoring candidate webcam feeds, audio signals, and browser activities (like tab switching and forbidden keystrokes) to ensure test integrity.`;
    }

    if (query.includes('help') || query.includes('support') || query.includes('contact') || query.includes('admin') || query.includes('desk')) {
        return `For additional technical support or portal queries, you can reach out to our platform administration team at support@placemux.com or raise an escalation in your dashboard.`;
    }

    // 2. Technical Glossary & Prep Queries (for general coding/placement assistant)
    const techGlossary = {
        'java': 'Java is a popular, class-based, object-oriented programming language designed to have as few implementation dependencies as possible. It is widely used for enterprise web applications, Android development, and backend services.',
        'javascript': 'JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions. It is the scripting language for web pages and is also used in runtime environments like Node.js.',
        'js': 'JavaScript (JS) is a lightweight, interpreted, or just-in-time compiled programming language with first-class functions. It is the scripting language for web pages and is also used in runtime environments like Node.js.',
        'python': 'Python is a high-level, general-purpose programming language. Its design philosophy emphasizes code readability with the use of significant indentation. It is extensively used in web development, data science, and AI/ML.',
        'react': 'React is a free and open-source front-end JavaScript library for building user interfaces based on components. It is maintained by Meta and a community of individual developers and companies.',
        'sql': 'SQL (Structured Query Language) is a standardized programming language used to manage relational databases and perform various operations on the data in them (like querying, updating, and deleting records).',
        'html': 'HTML (HyperText Markup Language) is the standard markup language for documents designed to be displayed in a web browser. It defines the content and structure of web pages.',
        'css': 'CSS (Cascading Style Sheets) is a style sheet language used for describing the presentation of a document written in a markup language like HTML. It handles the layout, colors, and fonts of pages.',
        'git': 'Git is a distributed version control system that tracks changes in any set of computer files, usually used for coordinating work among programmers collaboratively developing source code.',
        'data structure': 'Data structures are specialized formats for organizing, processing, retrieving, and storing data in computers so it can be accessed and worked with efficiently (e.g., Arrays, Lists, Stacks, Queues, Trees, Graphs).',
        'algorithm': 'An algorithm is a finite sequence of rigorous instructions, typically used to solve a class of specific problems or to perform a computation.'
    };

    for (const [key, value] of Object.entries(techGlossary)) {
        if (query.includes(key)) {
            return value;
        }
    }

    if (query.includes('resume') || query.includes('cv')) {
        return `To improve your resume on PlaceMux, ensure you list your active technical skills, specify a correct CGPA, and link your Github/LinkedIn profiles. You can also complete AI proctored assessments to earn verified badges.`;
    }
    if (query.includes('interview') || query.includes('prep') || query.includes('prepare')) {
        return `To prepare for interviews, review core concepts in your chosen programming languages, practice data structures and algorithms, and take mock assessments in our Assessments tab.`;
    }
    if (query.includes('placement') || query.includes('jobs') || query.includes('hiring') || query.includes('recruit')) {
        return `PlaceMux connects students directly with tech recruiters. Keep your profile updated, complete skills assessments, and monitor the Jobs board for match recommendations.`;
    }

    // 3. Role-specific queries
    if (context.role === 'student') {
        const name = context.name || 'Student';
        const skills = context.skills || 'None listed yet';
        const apps = context.apps || 0;
        const tests = context.tests || 0;
        const cgpa = context.cgpa || 'Not provided';
        
        if (query.includes('cgpa') || query.includes('gpa') || query.includes('grade')) {
            return `Hello ${name}, your current registered CGPA is ${cgpa}. Maintaining a strong academic record will keep your profile attractive to recruiters listing top-tier roles.`;
        }
        if (query.includes('skill') || query.includes('lang') || query.includes('tech') || query.includes('javascript') || query.includes('python')) {
            return `I see you have listed "${skills}" in your skills portfolio. I highly recommend completing our AI proctored assessments for these technologies to display a verified badge on your recruiter feed.`;
        }
        if (query.includes('app') || query.includes('apply') || query.includes('status') || query.includes('job')) {
            if (query.includes('how many') || query.includes('number') || query.includes('count')) {
                return `You have submitted ${apps} job applications on PlaceMux. You can monitor their review status directly on the Applications dashboard.`;
            }
            return `You currently have ${apps} active job applications. To boost your placement opportunities, keep checking the Jobs tab for matches aligning with your skillset: ${skills}.`;
        }
        if (query.includes('test') || query.includes('assessment') || query.includes('proctor')) {
            return `You have completed ${tests} verified AI assessments. Completing assessments not only verifies your skills but also boosts your rank in recruiter candidate searches.`;
        }
        if (query.includes('hi') || query.includes('hello') || query.includes('hey') || query.includes('introduce') || query.includes('who are you')) {
            return `Hi ${name}! I am the PlaceMux Career Assistant. I see you've submitted ${apps} applications and completed ${tests} skills assessments. How can I help guide your placement journey today?`;
        }
        return `As your career mentor, I want to highlight that you have listed "${skills}" with a CGPA of ${cgpa}. Please let me know how I can help with your assessments, application status, or interview preparations!`;
    }
    
    if (context.role === 'admin') {
        const name = context.name || 'Admin';
        const company = context.companyName || 'your company';
        const activeJobs = context.activeJobs || 0;
        const totalApps = context.totalApps || 0;
        
        if (query.includes('job') || query.includes('post') || query.includes('list')) {
            return `You currently have ${activeJobs} active job listings for ${company}. You can modify these postings, update salaries, or publish new vacancies using the Job Management interface.`;
        }
        if (query.includes('app') || query.includes('candidate') || query.includes('student') || query.includes('resume')) {
            return `Your job listings have received a total of ${totalApps} student applications. You can screen applicants, read their profiles, and evaluate their proctoring trust logs in the candidates list.`;
        }
        if (query.includes('hi') || query.includes('hello') || query.includes('hey') || query.includes('introduce') || query.includes('who are you')) {
            return `Hello ${name}, thank you for recruiting with ${company}. You currently have ${activeJobs} active postings and ${totalApps} total applications. How can I assist you with candidate filtering or assessment analytics?`;
        }
        if (query.includes('audit') || query.includes('flag') || query.includes('system')) {
            return `Hello System Administrator. You are logged in with supreme access. How can I assist you with portal audits, user flag reviews, or system configurations?`;
        }
        return `Welcome to the Admin Assistant. You have full access to inspect audit reports, manage user verification escalations, post/manage jobs, and audit system metrics. Please let me know how I can assist.`;
    }
    
    if (context.role === 'instructor') {
        const name = context.name || 'Instructor';
        const college = context.collegeName || 'your institution';
        const totalStudents = context.totalStudents || 0;
        const verifiedStudents = context.verifiedStudents || 0;
        
        if (query.includes('student') || query.includes('enroll') || query.includes('count')) {
            return `Your institution (${college}) has ${totalStudents} enrolled student profiles, with ${verifiedStudents} profiles verified. You can monitor their placement tracking status on your student dashboard.`;
        }
        if (query.includes('verify') || query.includes('approve') || query.includes('registration')) {
            const pending = totalStudents - verifiedStudents;
            return `You have verified ${verifiedStudents} students out of ${totalStudents} total. There are ${pending >= 0 ? pending : 0} student profiles pending verification. You can approve them in the student roster.`;
        }
        if (query.includes('hi') || query.includes('hello') || query.includes('hey') || query.includes('introduce') || query.includes('who are you')) {
            return `Hello Instructor ${name}! Welcome to the academic placement portal for ${college}. I am here to help you manage the profile pipeline of your ${totalStudents} enrolled students. How can I help you today?`;
        }
        return `For ${college}, you have registered ${totalStudents} students (${verifiedStudents} verified). Let me know if you need support pulling placement metrics or reviewing individual verification requests.`;
    }

    return `Hello! How can I assist you with your role-specific placement data or navigation on the PlaceMux portal today?`;
};

const getAIChatResponse = async (userMessage, threadHistory = [], systemInstruction = "") => {
    const contents = [
        ...threadHistory,
        { role: "user", parts: [{ text: userMessage }] }
    ];
    const sysInstruction = systemInstruction || "You are a professional HR recruiter at a top tech company. Respond as a professional recruiter / career mentor. Keep it concise, helpful, and under 3 sentences.";
    try {
        return await callGemini(contents, sysInstruction);
    } catch (err) {
        const context = parseSystemInstruction(sysInstruction);
        return getSimulatedAIChatResponse(userMessage, context);
    }
};
exports.getAIChatResponse = getAIChatResponse;

