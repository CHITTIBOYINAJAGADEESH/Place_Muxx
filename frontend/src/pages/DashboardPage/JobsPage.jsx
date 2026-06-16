import React, { useState, useEffect } from "react";
import { useAppSelector } from "../../hooks/useRedux";
import apiClient from "../../api/client";
import { 
  Search, MapPin, DollarSign, Briefcase, Star, Filter, Heart, 
  Plus, X, Calendar, Clipboard, Users, Edit3, Trash2, Eye, ShieldCheck
} from "lucide-react";
import { toast } from "sonner";

const JobsPage = () => {
  const { user } = useAppSelector((s) => s.auth);
  const isCompany = user?.role === "company";

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState([]);
  
  // Modals state
  const [showPostModal, setShowPostModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [viewingJob, setViewingJob] = useState(null);

  // Forms state
  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "", // Skills
    location: "",
    salary_min: "",
    salary_max: "",
    experience_level: "Entry Level",
    expires_at: ""
  });

  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    requirements: "",
    location: "",
    salary_min: "",
    salary_max: "",
    experience_level: "Entry Level",
    expires_at: "",
    is_active: true
  });

  const fetchJobs = async () => {
    try {
      setLoading(true);
      if (isCompany) {
        const res = await apiClient.get("/company/jobs");
        setJobs(res.data.data.jobs || []);
      } else {
        const res = await apiClient.get("/student/jobs");
        setJobs(res.data.data.jobs || []);
      }
    } catch (err) {
      console.warn("Failed to fetch jobs from server. Using fallback data.");
      if (!isCompany) {
        setJobs([
          {
            id: 1,
            title: "Associate Software Engineer",
            company: { name: "TechNova Solutions" },
            location: "Bengaluru (Hybrid)",
            salary_min: 1200000,
            salary_max: 1500000,
            requirements: "React, Node.js, PostgreSQL",
            saved: false
          },
          {
            id: 2,
            title: "Frontend Developer Intern",
            company: { name: "Acme Corporate Systems" },
            location: "Remote (India)",
            salary_min: 450000,
            salary_max: 600000,
            requirements: "React.js, Redux, Tailwind CSS",
            saved: true
          }
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [user]);

  const handleApply = async (jobId, title) => {
    try {
      await apiClient.post("/student/apply", { job_id: jobId });
      toast.success(`Application for "${title}" submitted successfully!`);
    } catch (err) {
      toast.error(err.response?.data?.message || `Already applied or failed to submit application.`);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!form.title) {
      toast.error("Job Title is required!");
      return;
    }
    try {
      await apiClient.post("/company/jobs", {
        title: form.title,
        description: form.description,
        requirements: form.requirements, 
        location: form.location,
        salary_min: form.salary_min ? parseFloat(form.salary_min) : undefined,
        salary_max: form.salary_max ? parseFloat(form.salary_max) : undefined,
        expires_at: form.expires_at || undefined
      });
      toast.success("Job posted successfully!");
      setShowPostModal(false);
      setForm({
        title: "",
        description: "",
        requirements: "",
        location: "",
        salary_min: "",
        salary_max: "",
        experience_level: "Entry Level",
        expires_at: ""
      });
      fetchJobs();
    } catch (err) {
      toast.error("Failed to post job");
    }
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setEditForm({
      title: job.title || "",
      description: job.description || "",
      requirements: job.requirements || "",
      location: job.location || "",
      salary_min: job.salary_min || "",
      salary_max: job.salary_max || "",
      experience_level: job.experience_level || "Entry Level",
      expires_at: job.expires_at ? new Date(job.expires_at).toISOString().split('T')[0] : "",
      is_active: job.is_active !== undefined ? job.is_active : true
    });
  };

  const handleUpdateJob = async (e) => {
    e.preventDefault();
    if (!editForm.title) {
      toast.error("Job Title is required!");
      return;
    }
    try {
      await apiClient.patch(`/company/jobs/${editingJob.id}`, {
        title: editForm.title,
        description: editForm.description,
        requirements: editForm.requirements,
        location: editForm.location,
        salary_min: editForm.salary_min ? parseFloat(editForm.salary_min) : null,
        salary_max: editForm.salary_max ? parseFloat(editForm.salary_max) : null,
        expires_at: editForm.expires_at || null,
        is_active: editForm.is_active
      });
      toast.success("Job posting updated successfully!");
      setEditingJob(null);
      fetchJobs();
    } catch (err) {
      toast.error("Failed to update job posting");
    }
  };

  const handleDeleteJob = async (jobId, title) => {
    if (!window.confirm(`Are you sure you want to delete the job posting "${title}"?`)) {
      return;
    }
    try {
      await apiClient.delete(`/company/jobs/${jobId}`);
      toast.success("Job posting deleted successfully!");
      fetchJobs();
    } catch (err) {
      toast.error("Failed to delete job posting");
    }
  };

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    (isCompany 
      ? j.description?.toLowerCase().includes(search.toLowerCase())
      : j.company?.name?.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2">
            <Briefcase className="w-8 h-8 text-blue-600" />
            {isCompany ? "Manage Posted Job Openings" : "Job Recommendations"}
          </h1>
          <p className="text-sm text-slate-500">
            {isCompany 
              ? "Publish new job opportunities, track applicants, and manage your placement listings."
              : "Discover vetted placement opportunities matched with your verified assessments performance."
            }
          </p>
        </div>
        {isCompany && (
          <button
            onClick={() => setShowPostModal(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/10 cursor-pointer transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-4 h-4" /> Post New Job
          </button>
        )}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={isCompany ? "Search by job title or description..." : "Search roles, companies or skills..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 rounded-2xl outline-none text-sm transition-all text-slate-800"
          />
        </div>
      </div>

      {/* Jobs Listing */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">
          <span className="inline-block animate-spin mr-2">🌀</span> Loading jobs...
        </div>
      ) : isCompany ? (
        // RECRUITER VIEW: TABLE OF POSTED JOBS WITH ACTIONS & LAST DATE
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
          {filteredJobs.length === 0 ? (
            <div className="p-12 text-center text-slate-450 italic">
              No jobs posted yet. Click "Post New Job" to list your first opening.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs font-semibold text-slate-700">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10px] font-black uppercase tracking-wider">
                    <th className="px-6 py-4">Job Title</th>
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Salary Package</th>
                    <th className="px-6 py-4">Last Date</th>
                    <th className="px-6 py-4">Applicants</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredJobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-extrabold text-slate-800 text-sm">{job.title}</p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                            Posted: {new Date(job.created_at || Date.now()).toLocaleDateString()}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {job.location || "N/A"}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-0.5"><DollarSign className="w-3.5 h-3.5 text-slate-400" /> 
                          {job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L - ₹${(job.salary_max/100000).toFixed(1)}L LPA` : "N/A"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1.5 text-slate-600 font-bold">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {job.expires_at ? new Date(job.expires_at).toLocaleDateString() : "No Limit"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold flex items-center gap-1.5 w-fit">
                          <Users className="w-3.5 h-3.5" /> {job._count?.applications || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                          job.is_active ? "bg-green-50 text-green-700 border border-green-100" : "bg-slate-100 text-slate-500"
                        }`}>
                          {job.is_active ? "Active" : "Closed"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setViewingJob(job)}
                            title="View details"
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(job)}
                            title="Edit job opening"
                            className="p-1.5 hover:bg-blue-55 text-blue-50 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteJob(job.id, job.title)}
                            title="Delete job opening"
                            className="p-1.5 hover:bg-red-55 text-red-50 hover:text-red-650 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        // STUDENT VIEW: JOBS GRID
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredJobs.map((job) => {
            const reqs = job.requirements ? job.requirements.split(",") : [];
            const salMin = job.salary_min ? `₹${(job.salary_min/100000).toFixed(1)}L` : "N/A";
            const salMax = job.salary_max ? `₹${(job.salary_max/100000).toFixed(1)}L` : "N/A";
            const salaryText = `${salMin} - ${salMax} LPA`;

            return (
              <div
                key={job.id}
                className="bg-white border border-slate-100 p-6 rounded-2xl flex flex-col justify-between hover:shadow-md transition-all relative overflow-hidden"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-2xl border border-slate-100 flex-shrink-0">
                        💼
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-800 leading-snug">{job.title}</h3>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">{job.company?.name || "Corporate Partner"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold text-slate-500 mb-5 pl-1.5">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" /> {job.location || "Remote"}
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-slate-400" /> {salaryText}
                    </div>
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-slate-400" /> Full-Time
                    </div>
                    <div className="flex items-center gap-2 text-rose-650 font-bold">
                      <Calendar className="w-4 h-4 text-rose-400" /> Apply By: {job.expires_at ? new Date(job.expires_at).toLocaleDateString() : "No Limit"}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {reqs.map((skill) => (
                      <span key={skill} className="text-[10px] font-bold px-2.5 py-1 bg-slate-50 text-slate-550 border border-slate-100 rounded-lg">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center gap-4 pt-4 border-t border-slate-50 mt-auto">
                  <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-150">
                    95% Match
                  </span>
                  <button
                    onClick={() => handleApply(job.id, job.title)}
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            );
          })}

          {filteredJobs.length === 0 && (
            <div className="lg:col-span-2 text-center py-12 text-slate-400">
              No matching jobs found. Try adjusting your query or filters.
            </div>
          )}
        </div>
      )}

      {/* Post Job Modal */}
      {showPostModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                Post New Job Opening
              </h3>
              <button
                onClick={() => setShowPostModal(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handlePostJob} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Full Stack Engineer"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Provide details about roles and responsibilities..."
                    rows={3}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50 resize-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Required Skills (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={form.requirements}
                    onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                    placeholder="e.g. React, Node.js, Express, PostgreSQL"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Location</label>
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Bengaluru, Remote"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Experience Level</label>
                  <select
                    value={form.experience_level}
                    onChange={(e) => setForm({ ...form, experience_level: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  >
                    <option>Entry Level</option>
                    <option>Mid Level (2-4 Years)</option>
                    <option>Senior Level (5+ Years)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Min Salary Package (LPA)</label>
                  <input
                    type="number"
                    value={form.salary_min}
                    onChange={(e) => setForm({ ...form, salary_min: e.target.value })}
                    placeholder="e.g. 600000"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Max Salary Package (LPA)</label>
                  <input
                    type="number"
                    value={form.salary_max}
                    onChange={(e) => setForm({ ...form, salary_max: e.target.value })}
                    placeholder="e.g. 1200000"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Application Last Date (Deadline)</label>
                  <input
                    type="date"
                    value={form.expires_at}
                    onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-350 text-slate-650 font-bold rounded-xl text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer transition-all"
                >
                  Publish Opening
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                Edit Job Details
              </h3>
              <button
                onClick={() => setEditingJob(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleUpdateJob} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Title *</label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    placeholder="e.g. Full Stack Engineer"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="Provide details about roles and responsibilities..."
                    rows={3}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50 resize-none"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Required Skills (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={editForm.requirements}
                    onChange={(e) => setEditForm({ ...editForm, requirements: e.target.value })}
                    placeholder="e.g. React, Node.js, Express, PostgreSQL"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Location</label>
                  <input
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    placeholder="e.g. Bengaluru, Remote"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Experience Level</label>
                  <select
                    value={editForm.experience_level}
                    onChange={(e) => setEditForm({ ...editForm, experience_level: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  >
                    <option>Entry Level</option>
                    <option>Mid Level (2-4 Years)</option>
                    <option>Senior Level (5+ Years)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Min Salary Package (LPA)</label>
                  <input
                    type="number"
                    value={editForm.salary_min}
                    onChange={(e) => setEditForm({ ...editForm, salary_min: e.target.value })}
                    placeholder="e.g. 600000"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Max Salary Package (LPA)</label>
                  <input
                    type="number"
                    value={editForm.salary_max}
                    onChange={(e) => setEditForm({ ...editForm, salary_max: e.target.value })}
                    placeholder="e.g. 1200000"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Application Last Date (Deadline)</label>
                  <input
                    type="date"
                    value={editForm.expires_at}
                    onChange={(e) => setEditForm({ ...editForm, expires_at: e.target.value })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Active Status</label>
                  <select
                    value={editForm.is_active ? "true" : "false"}
                    onChange={(e) => setEditForm({ ...editForm, is_active: e.target.value === "true" })}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                  >
                    <option value="true">Active (Accepting Applications)</option>
                    <option value="false">Closed (Disabled)</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="px-4 py-2 border border-slate-200 hover:border-slate-350 text-slate-650 font-bold rounded-xl text-xs cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer transition-all"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Job Detail Modal */}
      {viewingJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" />
                View Job Posting Details
              </h3>
              <button
                onClick={() => setViewingJob(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Job Title</p>
                <p className="text-base font-extrabold text-slate-800">{viewingJob.title}</p>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Job Description</p>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed bg-slate-50 p-3.5 border border-slate-100 rounded-xl whitespace-pre-wrap">
                  {viewingJob.description || "No description provided."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Location</p>
                  <p className="text-xs font-extrabold text-slate-850 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {viewingJob.location || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Experience Level</p>
                  <p className="text-xs font-extrabold text-slate-850 flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-slate-400" /> {viewingJob.experience_level || "Entry Level"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Salary Package</p>
                  <p className="text-xs font-extrabold text-slate-850 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                    {viewingJob.salary_min ? `₹${(viewingJob.salary_min/100000).toFixed(1)}L - ₹${(viewingJob.salary_max/100000).toFixed(1)}L LPA` : "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Last Date (Deadline)</p>
                  <p className="text-xs font-extrabold text-slate-850 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {viewingJob.expires_at ? new Date(viewingJob.expires_at).toLocaleDateString() : "No Limit"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 block mb-1">Required Skills Passport</p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {viewingJob.requirements ? (
                    viewingJob.requirements.split(",").map((sk) => (
                      <span key={sk} className="px-2.5 py-1 bg-blue-50 text-blue-750 border border-blue-100/40 rounded-lg text-[10px] font-black">
                        {sk.trim()}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs italic text-slate-450">No special skills listed.</span>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingJob(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-all"
              >
                Close details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsPage;
