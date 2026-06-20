import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../hooks/useRedux";
import apiClient from "../../api/client";
import { toast } from "sonner";
import { 
  Briefcase, Calendar, Users, CheckCircle, XCircle, AlertCircle, 
  TrendingUp, Plus, Award, Sparkles, Clock, ShieldCheck, Play, Trash2 
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const getW3SchoolsUrl = (skill) => {
  const s = (skill || "").toLowerCase();
  if (s.includes("react")) return "https://www.w3schools.com/react/default.asp";
  if (s.includes("node")) return "https://www.w3schools.com/nodejs/default.asp";
  if (s.includes("javascript") || s === "js") return "https://www.w3schools.com/js/default.asp";
  if (s.includes("python")) return "https://www.w3schools.com/python/default.asp";
  if (s.includes("sql")) return "https://www.w3schools.com/sql/default.asp";
  if (s.includes("html")) return "https://www.w3schools.com/html/default.asp";
  if (s.includes("css")) return "https://www.w3schools.com/css/default.asp";
  if (s.includes("typescript") || s.includes("ts")) return "https://www.w3schools.com/typescript/index.php";
  if (s.includes("java")) return "https://www.w3schools.com/java/default.asp";
  if (s.includes("c++") || s.includes("cpp")) return "https://www.w3schools.com/cpp/default.asp";
  if (s.includes("c#") || s.includes("cs")) return "https://www.w3schools.com/cs/default.asp";
  if (s.includes("php")) return "https://www.w3schools.com/php/default.asp";
  if (s.includes("git")) return "https://www.w3schools.com/git/default.asp";
  return `https://www.google.com/search?q=site:w3schools.com+${encodeURIComponent(skill)}`;
};

const DashboardPage = () => {
  const { user } = useAppSelector((s) => s.auth);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [aiRecs, setAiRecs] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      let endpoint = "/student/dashboard";
      if (user?.role === "company" || user?.role === "admin" || user?.role === "manager") endpoint = "/admin/dashboard";
      else if (user?.role === "college" || user?.role === "instructor") endpoint = "/instructor/dashboard";

      const res = await apiClient.get(endpoint);
      setData(res.data.data);
      setLoading(false); // Stop full-page loader immediately

      if (user?.role === "student") {
        setLoadingRecs(true);
        try {
          const recsRes = await apiClient.get("/student/recommendations");
          setAiRecs(recsRes.data.data.recommendations || []);
        } catch (err) {
          console.warn("AI Recommendations failed, using fallbacks.");
        } finally {
          setLoadingRecs(false);
        }
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to load dashboard data");
      setLoading(false);
    }
  };

  const handleDeleteAssessmentHistory = async (sessionId) => {
    if (!window.confirm("Are you sure you want to delete this assessment record from your history?")) {
      return;
    }
    try {
      await apiClient.delete(`/assessment/sessions/${sessionId}`);
      toast.success("Assessment history entry deleted successfully!");
      fetchDashboardData();
    } catch (err) {
      toast.error("Failed to delete assessment history entry");
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Company Actions: Shortlist / Reject
  const handleUpdateAppStatus = async (appId, newStatus) => {
    try {
      await apiClient.patch(`/company/applications/${appId}`, { status: newStatus });
      toast.success(`Application updated to ${newStatus.toLowerCase()}!`);
      fetchDashboardData();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  // Admin Actions: Approve / Reject Verification
  const handleVerifyUser = async (userId, status) => {
    try {
      await apiClient.patch(`/admin/users/${userId}/verify`, { status, notes: "Admin dashboard action" });
      toast.success(`User verification status set to ${status.toLowerCase()}!`);
      fetchDashboardData();
    } catch (err) {
      toast.error("Failed to update verification");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // ─── 1. Student Dashboard ───────────────────────────────────────────────────
  if (user?.role === "student") {
    const stats = data?.stats || { total_applications: 0, assessments_taken: 0 };
    const recentApps = data?.recent_applications || [];
    const recentAss = data?.recent_assessments || [];
    const skills = data?.user?.profile?.skills || ["JavaScript", "React", "CSS"];

    return (
      <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-8 text-white shadow-xl shadow-blue-500/10">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Student Dashboard
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Welcome back, {data?.user?.full_name || user?.full_name || user?.email?.split("@")[0] || "User"}! 👋
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Verify your skills with our Gemini AI assessment tool, get dynamic recruiter matches, and secure your next big engineering role.
            </p>
          </div>
          <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center justify-center pr-12 pointer-events-none">
            <Sparkles className="w-64 h-64 text-white" />
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
              📝
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Total Applications</p>
              <p className="text-2xl font-black text-slate-800">{stats.total_applications}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
              🏆
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Assessments Completed</p>
              <p className="text-2xl font-black text-slate-800">{stats.assessments_taken}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              🛡️
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Verification Status</p>
              <p className="text-sm font-bold text-slate-800 mt-1 capitalize">Verified Profile</p>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Recent Applications */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold text-slate-800">Recent Applications</h3>
                <span className="text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => navigate("/dashboard/jobs")}>
                  Browse Jobs
                </span>
              </div>
              {recentApps.length === 0 ? (
                <div className="text-center py-8 text-slate-450">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">No jobs applied to yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {recentApps.map((app) => (
                    <div key={app.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl">
                      <p className="text-xs font-bold text-slate-800">{app.job.title}</p>
                      <p className="text-[10px] text-slate-500">{app.job.company?.name || "Corporate Recruiters"}</p>
                      <div className="flex justify-between items-center mt-2.5">
                        <span className="text-[9px] text-slate-400">
                          {new Date(app.applied_at).toLocaleDateString()}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          app.status === "OFFERED" ? "bg-green-50 text-green-700" :
                          app.status === "SHORTLISTED" ? "bg-blue-50 text-blue-700" :
                          app.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-slate-100 text-slate-600"
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Recent Assessments */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-bold text-slate-800">Recent Assessments</h3>
                <span className="text-xs text-blue-600 cursor-pointer hover:underline" onClick={() => navigate("/dashboard/assessments")}>
                  Take Assessment
                </span>
              </div>
              {recentAss.length === 0 ? (
                <div className="text-center py-8 text-slate-450">
                  <Award className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-xs">No assessments taken yet.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {recentAss.map((session) => (
                    <div key={session.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{session.assessment?.title || "MCQ Test"}</p>
                        <p className="text-[10px] text-slate-500">
                          {session.ended_at ? new Date(session.ended_at).toLocaleDateString() : "In Progress"}
                        </p>
                      </div>
                      {session.score && (
                        <div className="text-right flex items-center gap-3">
                          <div>
                            <p className="text-sm font-black text-slate-800">{session.score.raw_score}%</p>
                            <span className="text-[9px] text-slate-450 font-bold block">Score</span>
                          </div>
                          <button
                            onClick={() => handleDeleteAssessmentHistory(session.id)}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded-lg transition-colors cursor-pointer"
                            title="Delete assessment record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* AI recommendations */}
          <div className="lg:col-span-4 bg-white border border-slate-100 rounded-2xl shadow-sm p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold flex items-center gap-2 mb-6 text-slate-800">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                Gemini Career AI
              </h3>
              {loadingRecs ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                  <p className="text-xs text-slate-500">Analyzing your skills...</p>
                </div>
              ) : aiRecs.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <p className="text-xs">Add skills to your profile to get dynamic career recommendations.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {aiRecs.map((rec, i) => (
                    <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-2.5 shadow-sm hover:shadow-md transition-all">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-slate-800">{rec.title}</span>
                        <span className="text-[9px] bg-indigo-50 text-indigo-650 font-bold px-2 py-0.5 rounded-full border border-indigo-100">
                          {rec.score} Match
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-700 font-bold flex items-center justify-between mt-2 pt-2 border-t border-slate-200">
                        <span className="truncate max-w-[150px]">🎯 {rec.next_skill}</span>
                        <a 
                          href={getW3SchoolsUrl(rec.next_skill)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[9px] bg-indigo-600 hover:bg-indigo-700 text-white font-black px-2.5 py-1 rounded-lg transition-all cursor-pointer shadow-sm hover:shadow flex-shrink-0"
                        >
                          Learn Now →
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── 2. Company Dashboard ───────────────────────────────────────────────────
  if (user?.role === "company") {
    const stats = data?.stats || { total_jobs: 0, total_applications: 0, active_jobs: 0 };
    const recentJobs = data?.recent_jobs || [];
    const recentApps = data?.recent_applications || [];

    return (
      <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-800 rounded-3xl p-8 text-white shadow-xl">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Recruiter Dashboard
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {data?.company?.name || "Acme Corp"} Recruiter Panel 👋
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Post employment listings, review verified student applications, and shortlist candidates using blockchain-verified credentials.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
              💼
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Active Job Listings</p>
              <p className="text-2xl font-black text-slate-800">{stats.active_jobs}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
              👥
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Total Applications</p>
              <p className="text-2xl font-black text-slate-800">{stats.total_applications}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              📊
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Average Applicants/Job</p>
              <p className="text-2xl font-black text-slate-800">
                {stats.total_jobs > 0 ? (stats.total_applications / stats.total_jobs).toFixed(1) : 0}
              </p>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Recent Jobs */}
          <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-bold text-slate-800">Recent Postings</h3>
              <button 
                onClick={() => navigate("/dashboard/jobs")}
                className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-sm transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Post Job
              </button>
            </div>
            {recentJobs.length === 0 ? (
              <div className="text-center py-12 text-slate-450">
                <p className="text-xs">No jobs posted yet.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {recentJobs.map((job) => (
                  <div key={job.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl hover:border-slate-200 transition-all">
                    <div className="flex justify-between items-center">
                      <p className="text-xs font-bold text-slate-800">{job.title}</p>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        job.is_active ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                      }`}>
                        {job.is_active ? "Active" : "Closed"}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">{job.location || "Remote"}</p>
                    <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400 font-semibold">
                      <span>Posted: {new Date(job.created_at).toLocaleDateString()}</span>
                      <span className="text-blue-600 font-bold">{job._count?.applications || 0} applications</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Recent Applications with Actions */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-6">Candidates Application Queue</h3>
            {recentApps.length === 0 ? (
              <div className="text-center py-12 text-slate-450">
                <p className="text-xs">No candidate applications yet.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {recentApps.map((app) => (
                  <div key={app.id} className="p-4 border border-slate-100 rounded-xl hover:shadow-sm transition-all bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-800">{app.user.pii?.full_name || "Applicant"}</p>
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                          CGPA: {app.user.profile?.cgpa || "N/A"}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-450 mt-1">Applied for: <span className="font-semibold text-slate-650">{app.job.title}</span></p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(app.user.profile?.skills || []).slice(0, 3).map((sk) => (
                          <span key={sk} className="text-[8px] bg-blue-50 text-blue-600 font-bold px-1.5 py-0.5 rounded">
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-2.5 md:pt-0">
                      {app.status === "APPLIED" ? (
                        <>
                          <button
                            onClick={() => handleUpdateAppStatus(app.id, "REJECTED")}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg flex items-center justify-center transition-all cursor-pointer"
                            title="Reject"
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleUpdateAppStatus(app.id, "SHORTLISTED")}
                            className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                          >
                            Shortlist
                          </button>
                        </>
                      ) : (
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                          app.status === "SHORTLISTED" ? "bg-blue-50 text-blue-700" :
                          app.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
                        }`}>
                          {app.status}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── 3. Instructor Dashboard ────────────────────────────────────────────────
  if (user?.role === "college" || user?.role === "instructor") {
    const stats = data?.stats || { total_students: 0, verified_students: 0, placed_students: 0 };
    const recentStudents = data?.recent_students || [];

    return (
      <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-purple-700 via-indigo-700 to-indigo-800 rounded-3xl p-8 text-white shadow-xl">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              Instructor Dashboard
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {data?.college?.name || "Instructor"} Portal 👋
            </h1>
            <p className="text-sm text-purple-100/90 leading-relaxed">
              Verify student records, track assessments, and guide placements.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
              🎓
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Enrolled Students</p>
              <p className="text-2xl font-black text-slate-800">{stats.total_students}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
              🛡️
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Verified Profiles</p>
              <p className="text-2xl font-black text-slate-800">{stats.verified_students}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              💼
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Placed Students</p>
              <p className="text-2xl font-black text-slate-800">{stats.placed_students}</p>
            </div>
          </div>
        </div>

        {/* Content Layout */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
          <h3 className="text-base font-bold text-slate-800 mb-6">Registered Campus Students</h3>
          {recentStudents.length === 0 ? (
            <div className="text-center py-12 text-slate-450">
              <p className="text-xs">No students registered under this instructor.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="pb-3">Student Name</th>
                    <th className="pb-3">Email Address</th>
                    <th className="pb-3">CGPA</th>
                    <th className="pb-3">Skills</th>
                    <th className="pb-3">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-xs">
                  {recentStudents.map((profile) => (
                    <tr key={profile.id} className="hover:bg-slate-50/50">
                      <td className="py-3.5 font-bold text-slate-800">{profile.user?.pii?.full_name || "N/A"}</td>
                      <td className="py-3.5 text-slate-500">{profile.user?.email}</td>
                      <td className="py-3.5 font-bold text-slate-700">{profile.cgpa || "N/A"}</td>
                      <td className="py-3.5">
                        <div className="flex gap-1">
                          {(profile.skills || []).slice(0, 3).map((sk) => (
                            <span key={sk} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-[9px] font-semibold">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="flex items-center gap-1 text-emerald-600 font-bold">
                          <CheckCircle className="w-4 h-4" /> Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── 4. Admin Dashboard ─────────────────────────────────────────────────────
  if (user?.role === "admin" || user?.role === "company" || user?.role === "manager") {
    const stats = data?.stats || { 
      total_users: 0, 
      active_users: 0, 
      pending_verifications: 0, 
      total_jobs: 0,
      active_sessions: 0 
    };
    const recentLogs = data?.recent_audit_logs || [];
    const pendingVerifications = data?.recent_users?.filter(u => u.verifications?.[0]?.status === "PENDING") || [];
    const usersByRole = data?.users_by_role || [];
    const recentUsers = data?.recent_users || [];

    return (
      <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl p-8 text-white shadow-xl shadow-red-500/10">
          <div className="relative z-10 space-y-2 max-w-2xl">
            <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              {user?.role === "manager" ? "Manager Dashboard" : "Administrator Dashboard"}
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight">
              {user?.role === "manager" ? "Manager Control Panel 👋" : "Admin Control Panel 👋"}
            </h1>
            <p className="text-sm text-red-100/90 leading-relaxed">
              Monitor server audits, manage active sessions, view role distribution, and verify users.
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl">
              👥
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Total Users</p>
              <p className="text-2xl font-black text-slate-800">{stats.total_users}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-650 flex items-center justify-center text-xl">
              🟢
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Active Sessions</p>
              <p className="text-2xl font-black text-slate-800">{stats.active_sessions || 0}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl">
              🛡️
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Active Users</p>
              <p className="text-2xl font-black text-slate-800">{stats.active_users}</p>
            </div>
          </div>
          <div className="bg-white border border-slate-100 p-6 rounded-2xl flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center text-xl">
              ⌛
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-400 mb-0.5">Pending Verifications</p>
              <p className="text-2xl font-black text-slate-800">{stats.pending_verifications}</p>
            </div>
          </div>
        </div>

        {/* Unified Statistics Block: Role Distribution & Recent Users */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Users by Role */}
          <div className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-6">Users by Role</h3>
            <div className="space-y-4">
              {usersByRole.map((roleStat) => {
                const count = roleStat._count?.role || 0;
                const totalUsersCount = stats.total_users || 1;
                const percentage = Math.round((count / totalUsersCount) * 100);
                return (
                  <div key={roleStat.role} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700 capitalize">
                      <span>{roleStat.role === 'college' ? 'instructor' : roleStat.role}s</span>
                      <span>{count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          roleStat.role === 'admin' || roleStat.role === 'company' ? 'bg-red-500' :
                          roleStat.role === 'instructor' || roleStat.role === 'college' ? 'bg-purple-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recently Registered Users */}
          <div className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-6">Recently Registered Users</h3>
            {recentUsers.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                <p className="text-xs">No registered users found.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 font-bold text-slate-400 uppercase tracking-wider">
                      <th className="pb-2">User</th>
                      <th className="pb-2">Role</th>
                      <th className="pb-2">Registered Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {recentUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/50">
                        <td className="py-2.5">
                          <div className="font-bold text-slate-800">{u.pii?.full_name || "New User"}</div>
                          <div className="text-[10px] text-slate-400">{u.email}</div>
                        </td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold capitalize ${
                            u.role === 'admin' ? 'bg-red-50 text-red-700' :
                            u.role === 'instructor' || u.role === 'college' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                          }`}>
                            {u.role === 'college' ? 'instructor' : u.role}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-400">
                          {new Date(u.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Existing Queues: Verification Request Queue & System Audit Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Pending Verifications */}
          <div className="lg:col-span-6 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-6">Verification Request Queue</h3>
            {pendingVerifications.length === 0 ? (
              <div className="text-center py-12 text-slate-450">
                <p className="text-xs">No pending verification requests.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {pendingVerifications.map((usr) => (
                  <div key={usr.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex justify-between items-center gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-800">{usr.pii?.full_name || "New User"}</p>
                        <span className="text-[8px] bg-red-100 text-red-700 font-bold px-1.5 py-0.5 rounded capitalize">
                          {usr.role === 'college' ? 'instructor' : usr.role}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">{usr.email}</p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleVerifyUser(usr.id, "REJECTED")}
                        className="py-1.5 px-3 border border-slate-200 hover:border-slate-300 font-bold rounded-xl text-xs text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
                      >
                        Reject
                      </button>
                      <button 
                        onClick={() => handleVerifyUser(usr.id, "APPROVED")}
                        className="py-1.5 px-3 bg-blue-600 hover:bg-blue-700 font-bold rounded-xl text-xs text-white shadow-sm transition-all cursor-pointer"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit Logs */}
          <div className="lg:col-span-6 bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-6">System Audit Logs</h3>
            <div className="flex flex-col gap-3 max-h-[350px] overflow-y-auto pr-1">
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-450 text-center py-8">No logs found.</p>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] leading-relaxed">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-slate-700">{log.action}</span>
                      <span className="text-[9px] text-slate-400">
                        {new Date(log.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-slate-500">
                      User: <span className="font-semibold text-slate-700">{log.user?.email || "System"}</span> | IP: {log.ip_address || "127.0.0.1"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 text-center">
      <p>Error: Unknown Role.</p>
    </div>
  );
};

export default DashboardPage;
