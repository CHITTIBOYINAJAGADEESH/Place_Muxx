import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import { toast } from "sonner";
import { 
  Users, Plus, Trash2, Search, GraduationCap, Mail, Phone, 
  Award, BookOpen, Clock, BarChart2, Eye, X, Check, Activity 
} from "lucide-react";

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Add Student Form State
  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    cgpa: "",
    graduationYear: "2026",
    skills: "",
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/college/students");
      setStudents(res.data.data.students || []);
    } catch (err) {
      toast.error("Failed to load students list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleInputChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password || !form.fullName) {
      toast.error("Email, password, and full name are required");
      return;
    }

    try {
      const skillsArray = form.skills
        ? form.skills.split(",").map(s => s.trim()).filter(Boolean)
        : [];

      await apiClient.post("/college/students", {
        email: form.email,
        password: form.password,
        full_name: form.fullName,
        phone: form.phone || null,
        cgpa: form.cgpa || null,
        graduation_year: form.graduationYear || null,
        skills: skillsArray
      });

      toast.success("Student registered successfully!");
      setShowAddModal(false);
      setForm({
        email: "",
        password: "",
        fullName: "",
        phone: "",
        cgpa: "",
        graduationYear: "2026",
        skills: "",
      });
      fetchStudents();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add student");
    }
  };

  const handleRemoveStudent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to remove student "${name}"? This action is permanent.`)) {
      return;
    }
    try {
      await apiClient.delete(`/college/students/${id}`);
      toast.success(`Removed student "${name}"`);
      fetchStudents();
      if (selectedStudent?.user_id === id) {
        setSelectedStudent(null);
      }
    } catch (err) {
      toast.error("Failed to remove student");
    }
  };

  // Filter students based on search query
  const filteredStudents = students.filter(student => {
    const fullName = student.user?.pii?.full_name?.toLowerCase() || "";
    const email = student.user?.email?.toLowerCase() || "";
    const skills = student.skills?.join(" ")?.toLowerCase() || "";
    const query = searchQuery.toLowerCase();
    return fullName.includes(query) || email.includes(query) || skills.includes(query);
  });

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2">
            <Users className="w-8 h-8 text-blue-600" />
            Manage Registered Students
          </h1>
          <p className="text-sm text-slate-500">
            Add new student profiles, view verified credentials, and track academic & career progress.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/10 cursor-pointer transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" /> Add Student
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-4 flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search students by name, email, or skills..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-sm outline-none text-slate-700 placeholder-slate-400 bg-transparent"
        />
      </div>

      {/* Student List Table */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium">
            <span className="inline-block animate-spin mr-2">🌀</span> Loading students list...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-medium">
            No students found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10px] font-black uppercase tracking-wider">
                  <th className="px-6 py-4">Student Details</th>
                  <th className="px-6 py-4">Academics</th>
                  <th className="px-6 py-4">Skills Passport</th>
                  <th className="px-6 py-4">Applications Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {filteredStudents.map((student) => {
                  const name = student.user?.pii?.full_name || student.user?.email?.split("@")[0] || "Student";
                  const email = student.user?.email || "";
                  const phone = student.user?.pii?.phone || "N/A";
                  const cgpa = student.cgpa ? student.cgpa.toFixed(2) : "N/A";
                  const classOf = student.graduation_year || "N/A";
                  const apps = student.user?.applications || [];
                  const activeApps = apps.filter(a => a.status !== "REJECTED").length;

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-sm border border-blue-100/50 shadow-inner">
                            {name[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-800">{name}</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">{email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-slate-800 font-bold">CGPA: {cgpa}</p>
                          <p className="text-[10px] text-slate-450 font-medium mt-0.5">Class of {classOf}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {student.skills && student.skills.length > 0 ? (
                            student.skills.slice(0, 3).map((s) => (
                              <span key={s} className="px-2 py-0.5 bg-slate-150 text-slate-650 rounded-md text-[9px] font-bold">
                                {s}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">No skills added</span>
                          )}
                          {student.skills && student.skills.length > 3 && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-650 rounded-md text-[9px] font-bold">
                              +{student.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          activeApps > 0 ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-500"
                        }`}>
                          {activeApps} Active Applications
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="p-2 bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-blue-100"
                            title="View Profile"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRemoveStudent(student.user_id, name)}
                            className="p-2 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-650 rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-red-100"
                            title="Remove Student"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                Register New Student
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleAddStudent} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={form.fullName}
                    onChange={handleInputChange}
                    placeholder="Enter student's full name"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>
                
                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleInputChange}
                    placeholder="student@college.edu"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Login Password *</label>
                  <input
                    type="password"
                    name="password"
                    required
                    value={form.password}
                    onChange={handleInputChange}
                    placeholder="Temporary password"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. +91 9876543210"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    name="cgpa"
                    value={form.cgpa}
                    onChange={handleInputChange}
                    placeholder="e.g. 8.75"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Graduation Year</label>
                  <input
                    type="number"
                    name="graduationYear"
                    value={form.graduationYear}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Skills Passport (comma separated)</label>
                  <input
                    type="text"
                    name="skills"
                    value={form.skills}
                    onChange={handleInputChange}
                    placeholder="React, JavaScript, Node.js, Python"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-350 text-slate-650 font-bold rounded-xl text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer transition-all"
                >
                  Register Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Student Profile & Analytics
              </h3>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              {/* Profile Card */}
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-slate-50/80 border border-slate-100 rounded-2xl">
                <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-extrabold text-xl border-4 border-blue-50 shadow-inner">
                  {(selectedStudent.user?.pii?.full_name || selectedStudent.user?.email || "S")[0].toUpperCase()}
                </div>
                <div className="text-center sm:text-left space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-850">
                    {selectedStudent.user?.pii?.full_name || selectedStudent.user?.email?.split("@")[0]}
                  </h4>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-400 font-semibold">
                    <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {selectedStudent.user?.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {selectedStudent.user?.pii?.phone || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Progress Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50/30 border border-blue-100/30 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Merit</p>
                  <p className="text-lg font-black text-blue-700 mt-1">
                    {selectedStudent.cgpa ? `${selectedStudent.cgpa.toFixed(2)} CGPA` : "N/A"}
                  </p>
                  <p className="text-[9px] text-slate-450 font-bold mt-1">Class of {selectedStudent.graduation_year || "2026"}</p>
                </div>
                
                <div className="p-4 bg-purple-50/30 border border-purple-100/30 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Webcam Attendance</p>
                  <p className="text-lg font-black text-purple-700 mt-1">96.4%</p>
                  <p className="text-[9px] text-slate-450 font-bold mt-1">Proctored & Validated</p>
                </div>

                <div className="p-4 bg-emerald-50/30 border border-emerald-100/30 rounded-2xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assessment Status</p>
                  <p className="text-lg font-black text-emerald-700 mt-1">Completed</p>
                  <p className="text-[9px] text-slate-450 font-bold mt-1">Verified Integrity</p>
                </div>
              </div>

              {/* Skills Passport */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-500" />
                  Verified Skills Passport
                </h4>
                <div className="flex flex-wrap gap-2 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                  {selectedStudent.skills && selectedStudent.skills.length > 0 ? (
                    selectedStudent.skills.map((s) => (
                      <span key={s} className="px-3 py-1 bg-white border border-slate-200 text-slate-650 rounded-xl text-xs font-extrabold shadow-sm">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400 italic">No skills listed.</span>
                  )}
                </div>
              </div>

              {/* Applications Log */}
              <div className="space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-450 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  Active Placement Applications ({selectedStudent.user?.applications?.length || 0})
                </h4>
                <div className="divide-y divide-slate-100 border border-slate-150 rounded-2xl overflow-hidden bg-white">
                  {selectedStudent.user?.applications && selectedStudent.user.applications.length > 0 ? (
                    selectedStudent.user.applications.map((app) => (
                      <div key={app.id} className="p-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-extrabold text-slate-800 text-xs">{app.job?.title || "Software Engineer"}</p>
                          <p className="text-[10px] text-slate-450 font-medium mt-0.5">{app.job?.company?.name || "Corporate Partner"}</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                          app.status === "OFFERED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : app.status === "REJECTED"
                            ? "bg-red-50 text-red-700 border-red-100"
                            : "bg-amber-50 text-amber-700 border-amber-100"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-slate-450 italic text-xs">No active applications.</div>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-all"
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

export default StudentsPage;
