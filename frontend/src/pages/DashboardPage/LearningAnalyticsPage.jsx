import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import { toast } from "sonner";
import { 
   Users, GraduationCap, Search, Award, BookOpen, 
   Activity, Mail, Phone, ChevronLeft, ChevronRight,
   Filter, CheckCircle, BarChart2, Star, Shield, ArrowUpRight
} from "lucide-react";

const LearningAnalyticsPage = () => {
  // Stats state
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    completedCourses: 0,
    avgPerformanceScore: 0
  });

  // Students list state
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedSkillCat, setSelectedSkillCat] = useState("");

  // Modal state
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Chart data state (calculated dynamically from fetched students or static values based on mock)
  const [chartData, setChartData] = useState({
    departments: [
      { name: "CSE", avg: 91.2 },
      { name: "IT", avg: 85.0 },
      { name: "ECE", avg: 83.6 },
      { name: "EEE", avg: 79.5 },
      { name: "MECH", avg: 72.8 }
    ],
    skillsDistribution: [
      { name: "Frontend", count: 12, color: "bg-blue-500" },
      { name: "Backend", count: 8, color: "bg-indigo-500" },
      { name: "Database", count: 7, color: "bg-purple-500" },
      { name: "DevOps & Cloud", count: 6, color: "bg-emerald-500" }
    ]
  });

  // Fetch stats
  const fetchStats = async () => {
    try {
      const res = await apiClient.get("/dashboard/stats");
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load dashboard stats", err);
    }
  };

  // Fetch students
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search: searchQuery,
        department: selectedDept,
        skillCategory: selectedSkillCat
      };

      const res = await apiClient.get("/students", { params });
      if (res.data.success) {
        setStudents(res.data.data.students || []);
        setTotal(res.data.data.total || 0);
        setTotalPages(res.data.data.totalPages || 1);
      }
    } catch (err) {
      toast.error("Failed to load student learning data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [page, selectedDept, selectedSkillCat]);

  // Handle search submit/trigger
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedDept("");
    setSelectedSkillCat("");
    setPage(1);
    // Timeout to ensure state updates
    setTimeout(() => {
      fetchStudents();
    }, 0);
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in font-sans">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-650 to-indigo-800 rounded-3xl p-8 text-white shadow-xl shadow-indigo-900/10">
        <div className="relative z-10 space-y-2 max-w-2xl animate-slide-up">
          <span className="bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-blue-100 border border-white/10">
            Sprint Day 8 Module
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Student Learning Analytics
          </h1>
          <p className="text-sm text-blue-100/90 leading-relaxed max-w-xl">
            Monitor institutional learning velocity, search through student academic merit index, and review skill category density.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center justify-center pr-16 pointer-events-none">
          <BarChart2 className="w-72 h-72 text-white" />
        </div>
      </div>

      {/* Summary Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Students */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-50/80 border border-blue-100/50 text-blue-600 flex items-center justify-center text-2xl flex-shrink-0">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Students</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{stats.totalStudents}</p>
            <span className="text-[10px] text-slate-500 font-bold block mt-0.5">Enrolled Profiles</span>
          </div>
        </div>

        {/* Active Students */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50/80 border border-emerald-100/50 text-emerald-600 flex items-center justify-center text-2xl flex-shrink-0">
            <Activity className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Students</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{stats.active_students || stats.activeStudents}</p>
            <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">Actively Participating</span>
          </div>
        </div>

        {/* Completed Courses */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50/80 border border-indigo-100/50 text-indigo-650 flex items-center justify-center text-2xl flex-shrink-0">
            <BookOpen className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Courses</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{stats.completedCourses}</p>
            <span className="text-[10px] text-indigo-600 font-bold block mt-0.5">Course modules passed</span>
          </div>
        </div>

        {/* Avg Performance Score */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-50/80 border border-amber-100/50 text-amber-600 flex items-center justify-center text-2xl flex-shrink-0">
            <Award className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Performance</p>
            <p className="text-3xl font-black text-slate-800 mt-1">{stats.avgPerformanceScore}%</p>
            <span className="text-[10px] text-amber-600 font-bold block mt-0.5">Average academic index</span>
          </div>
        </div>
      </div>

      {/* Visual Analytics / Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Department Performance Bar Chart */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              Average Performance by Department
            </h3>
            
            <div className="space-y-5">
              {chartData.departments.map((dept) => (
                <div key={dept.name} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-700">{dept.name} Department</span>
                    <span className="text-slate-500 font-semibold">{dept.avg}% Avg</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-700" 
                      style={{ width: `${dept.avg}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-slate-400 mt-6 pt-4 border-t border-slate-50 font-bold flex items-center justify-between">
            <span>Data updated automatically</span>
            <span className="text-blue-600">PlaceMux Analytics Index</span>
          </div>
        </div>

        {/* Right Column: Skills Distribution Chart */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              Student Skills Density
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {chartData.skillsDistribution.map((skill) => (
                <div key={skill.name} className="p-4 rounded-2xl border border-slate-50 bg-slate-50/50 flex flex-col gap-1.5 shadow-sm hover:scale-[1.02] transition-all duration-300">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${skill.color}`}></span>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{skill.name}</p>
                  </div>
                  <p className="text-2xl font-black text-slate-800 mt-1">{skill.count}</p>
                  <span className="text-[9px] text-slate-500 font-semibold">Specialists listed</span>
                </div>
              ))}
            </div>
          </div>
          <div className="text-[10px] text-slate-400 mt-6 pt-4 border-t border-slate-50 font-bold flex items-center justify-between">
            <span>Skill Category density</span>
            <span className="flex items-center gap-0.5 text-indigo-600"><Shield className="w-3 h-3" /> Verified Passport</span>
          </div>
        </div>
      </div>

      {/* Student List Section */}
      <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-850">Student Learning Registry</h3>
            <p className="text-xs text-slate-400 font-semibold mt-0.5">Search students, view details, and filter by departments or skills.</p>
          </div>
          <button
            onClick={handleResetFilters}
            className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-bold transition-all flex items-center gap-1 cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>

        {/* Search & Filters Controls */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Search Bar */}
          <div className="md:col-span-6 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-3 flex items-center gap-3">
            <Search className="w-5 h-5 text-slate-450 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search by student name, ID or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs outline-none text-slate-700 placeholder-slate-400 bg-transparent"
            />
          </div>

          {/* Department Filter */}
          <div className="md:col-span-3 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2.5 flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-450 flex-shrink-0" />
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold cursor-pointer border-none"
            >
              <option value="">All Departments</option>
              <option value="CSE">Computer Science (CSE)</option>
              <option value="IT">Information Tech (IT)</option>
              <option value="ECE">Electronics (ECE)</option>
              <option value="EEE">Electrical (EEE)</option>
              <option value="MECH">Mechanical (MECH)</option>
            </select>
          </div>

          {/* Skill Category Filter */}
          <div className="md:col-span-3 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2.5 flex items-center gap-2">
            <Award className="w-4 h-4 text-slate-450 flex-shrink-0" />
            <select
              value={selectedSkillCat}
              onChange={(e) => {
                setSelectedSkillCat(e.target.value);
                setPage(1);
              }}
              className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold cursor-pointer border-none"
            >
              <option value="">All Skills Categories</option>
              <option value="Frontend">Frontend Development</option>
              <option value="Backend">Backend Development</option>
              <option value="Database">Database Management</option>
              <option value="DevOps & Cloud">DevOps & Cloud</option>
            </select>
          </div>
        </form>

        {/* Data Table */}
        <div className="border border-slate-100 rounded-2xl overflow-hidden shadow-inner bg-slate-50/10">
          {loading ? (
            <div className="p-12 text-center text-slate-400 font-bold flex flex-col items-center justify-center gap-2">
              <span className="inline-block animate-spin text-2xl">🌀</span>
              <span className="text-xs">Loading analytics database records...</span>
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-bold text-xs">
              No matching student registry logs found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-450 text-[10px] font-black uppercase tracking-wider">
                    <th className="px-6 py-4">Student Details</th>
                    <th className="px-6 py-4 hidden sm:table-cell">Student ID</th>
                    <th className="px-6 py-4 hidden md:table-cell">Department</th>
                    <th className="px-6 py-4">Performance Score</th>
                    <th className="px-6 py-4 hidden lg:table-cell">Completed Courses</th>
                    <th className="px-6 py-4 hidden xl:table-cell">Skills</th>
                    <th className="px-6 py-4 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                  {students.map((student) => {
                    const initials = student.name.split(" ").map(n => n[0]).join("").toUpperCase();
                    const score = student.performance_score;

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/50 transition-colors duration-200">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8.5 h-8.5 rounded-xl bg-indigo-50 border border-indigo-100/50 text-indigo-650 flex items-center justify-center font-extrabold text-xs shadow-inner">
                              {initials}
                            </div>
                            <div>
                              <p className="font-extrabold text-slate-800">{student.name}</p>
                              <p className="text-[10px] text-slate-400 font-medium mt-0.5">{student.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 hidden sm:table-cell">
                          <span className="font-mono text-slate-500 font-bold bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                            {student.student_id}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-800 hidden md:table-cell">
                          {student.department?.name.split(" ")[0] || "General"}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black text-white ${
                              score >= 90 ? "bg-emerald-500" :
                              score >= 80 ? "bg-blue-500" :
                              score >= 70 ? "bg-amber-500" : "bg-red-500"
                            }`}>
                              {score}%
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center text-slate-800 hidden lg:table-cell">
                          {student.completed_courses} Modules
                        </td>
                        <td className="px-6 py-4 hidden xl:table-cell">
                          <div className="flex flex-wrap gap-1 max-w-[180px]">
                            {student.skills.slice(0, 2).map((skill) => (
                              <span key={skill.id} className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-650 rounded text-[9px] font-bold">
                                {skill.name}
                              </span>
                            ))}
                            {student.skills.length > 2 && (
                              <span className="px-2 py-0.5 bg-blue-50 border border-blue-100 text-blue-600 rounded text-[9px] font-bold">
                                +{student.skills.length - 2} more
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="p-1.5 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 text-slate-500 hover:text-indigo-650 rounded-xl transition-all cursor-pointer shadow-sm flex items-center justify-center inline-flex"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Pagination Section */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6">
          <p className="text-xs text-slate-400 font-semibold">
            Showing <span className="font-bold text-slate-700">{students.length}</span> of <span className="font-bold text-slate-700">{total}</span> student profiles
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs text-slate-650 font-bold px-3">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(p + 1, totalPages))}
              disabled={page === totalPages}
              className="p-2 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Student Profile Card Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-indigo-650" />
                Verified Student Index Profile
              </h3>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              {/* Profile Card Header */}
              <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl shadow-inner">
                <div className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white flex items-center justify-center font-extrabold text-lg shadow">
                  {selectedStudent.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-800">{selectedStudent.name}</h4>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-x-3 gap-y-0.5 text-xs text-slate-400 font-semibold">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {selectedStudent.email}</span>
                    {selectedStudent.phone && (
                      <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {selectedStudent.phone}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Summary Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50/30 border border-blue-100/30 rounded-2xl text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Performance Index</p>
                  <p className="text-lg font-black text-blue-700 mt-1">{selectedStudent.performance_score}%</p>
                </div>
                <div className="p-4 bg-purple-50/30 border border-purple-100/30 rounded-2xl text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Completed Courses</p>
                  <p className="text-lg font-black text-purple-700 mt-1">{selectedStudent.completed_courses} Modules</p>
                </div>
                <div className="p-4 bg-emerald-50/30 border border-emerald-100/30 rounded-2xl text-center">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Registry Status</p>
                  <p className={`text-sm font-black mt-2 inline-block px-2.5 py-0.5 rounded-full ${
                    selectedStudent.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
                  }`}>
                    {selectedStudent.status}
                  </p>
                </div>
              </div>

              {/* Student Metadata */}
              <div className="grid grid-cols-2 gap-4 border border-slate-100 rounded-2xl p-4 bg-slate-50/50">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Student Identification</span>
                  <p className="text-xs font-mono font-bold text-slate-800 mt-0.5">{selectedStudent.student_id}</p>
                </div>
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase">Associated Department</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">{selectedStudent.department?.name || "General Engineering"}</p>
                </div>
              </div>

              {/* Skills Passport */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  Verified Skills Passport
                </h4>
                <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border border-slate-100 rounded-2xl shadow-inner">
                  {selectedStudent.skills && selectedStudent.skills.length > 0 ? (
                    selectedStudent.skills.map((s) => (
                      <span key={s.id} className="px-3 py-1 bg-white border border-slate-200 text-slate-650 rounded-xl text-xs font-extrabold shadow-sm hover:border-slate-300 hover:text-slate-800 transition-colors duration-200">
                        {s.name} <span className="text-[9px] text-slate-400 font-bold bg-slate-50 px-1 py-0.5 rounded ml-1 border border-slate-100">{s.category}</span>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No skills listed.</span>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-all shadow shadow-slate-900/10"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningAnalyticsPage;
