import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import { toast } from "sonner";
import {
  Layers, Plus, Trash2, Edit3, Eye, Search, Filter,
  ChevronLeft, ChevronRight, BarChart2, Briefcase, Users,
  Clipboard, Activity, CheckCircle, X, Info, TrendingUp, AlertTriangle
} from "lucide-react";

const ManagementDashboard = () => {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState("kpis"); // 'kpis' | 'analytics' | 'crud'
  const [activeEntity, setActiveEntity] = useState("students"); // 'students' | 'companies' | 'jobs' | 'assessments' | 'applications'

  // Data Loading States
  const [stats, setStats] = useState({
    totalRecords: 0,
    activeRecords: 0,
    pendingRecords: 0,
    completedRecords: 0,
    details: {
      students: { total: 0, active: 0 },
      companies: { total: 0, active: 0 },
      jobs: { total: 0, active: 0 },
      assessments: { total: 0, active: 0 },
      applications: { total: 0, pending: 0, completed: 0 }
    }
  });

  const [analytics, setAnalytics] = useState({
    statusDistribution: [],
    categoryDistribution: [],
    monthlyTrends: []
  });

  // Table & CRUD States
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // Metadata dropdowns
  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [companiesMetadata, setCompaniesMetadata] = useState([]);
  const [jobsMetadata, setJobsMetadata] = useState([]);
  const [studentsMetadata, setStudentsMetadata] = useState([]);

  // Modals & Forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Form State
  const [form, setForm] = useState({});

  // 1. Fetch statistics
  const fetchStats = async () => {
    try {
      const res = await apiClient.get("/admin/crud/stats");
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load KPI stats:", err);
    }
  };

  // 2. Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const res = await apiClient.get("/admin/crud/analytics");
      if (res.data.success) {
        setAnalytics(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load analytics details:", err);
    }
  };

  // 3. Fetch list records
  const fetchRecords = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit,
        search: searchQuery,
        status: statusFilter,
        category: categoryFilter
      };
      const url = activeEntity === "users" ? "/users" : `/admin/crud/${activeEntity}`;
      const res = await apiClient.get(url, { params });
      if (res.data.success) {
        setRecords(res.data.data.records || []);
        setTotal(res.data.data.total || 0);
        setTotalPages(res.data.data.totalPages || 1);
      }
    } catch (err) {
      toast.error(`Failed to load ${activeEntity} records`);
    } finally {
      setLoading(false);
    }
  };

  // 4. Fetch metadata lists
  const fetchMetadata = async () => {
    try {
      const [colRes, deptRes] = await Promise.all([
        apiClient.get("/public/colleges").catch(() => null),
        apiClient.get("/public/departments").catch(() => null)
      ]);

      if (colRes?.data?.success) setColleges(colRes.data.data.colleges || []);
      if (deptRes?.data?.success) setDepartments(deptRes.data.data.departments || []);

      // Load companies & jobs for foreign key selections
      const [compRes, jobsRes, stuRes] = await Promise.all([
        apiClient.get("/admin/crud/companies?limit=100").catch(() => null),
        apiClient.get("/admin/crud/jobs?limit=100").catch(() => null),
        apiClient.get("/admin/crud/students?limit=100").catch(() => null),
      ]);

      if (compRes?.data?.success) setCompaniesMetadata(compRes.data.data.records || []);
      if (jobsRes?.data?.success) setJobsMetadata(jobsRes.data.data.records || []);
      if (stuRes?.data?.success) setStudentsMetadata(stuRes.data.data.records || []);
    } catch (err) {
      console.error("Metadata loading failed:", err);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchAnalytics();
    fetchMetadata();
  }, []);

  useEffect(() => {
    if (activeTab === "crud") {
      fetchRecords();
    }
  }, [activeTab, activeEntity, page, limit, statusFilter, categoryFilter]);

  // Trigger search on submit
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRecords();
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setCategoryFilter("");
    setPage(1);
  };

  // Change entity tab
  const handleEntityChange = (entity) => {
    setActiveEntity(entity);
    handleResetFilters();
  };

  // Open Create Modal
  const openCreateModal = () => {
    let initialForm = {};
    if (activeEntity === "students") {
      initialForm = { student_id: "", name: "", email: "", phone: "", department_id: departments[0]?.id || "", status: "Active", performance_score: 0, completed_courses: 0, college_id: colleges[0]?.id || "" };
    } else if (activeEntity === "companies") {
      initialForm = { name: "", industry: "", website: "", contact_email: "", is_active: true };
    } else if (activeEntity === "jobs") {
      initialForm = { company_id: companiesMetadata[0]?.id || "", title: "", description: "", requirements: "", location: "", salary_min: 0, salary_max: 0, expires_at: "", is_active: true };
    } else if (activeEntity === "assessments") {
      initialForm = { title: "", description: "", domain: "", duration_minutes: 60, is_active: true };
    } else if (activeEntity === "applications") {
      initialForm = { user_id: studentsMetadata[0]?.user_id || "", job_id: jobsMetadata[0]?.id || "", status: "APPLIED" };
    } else if (activeEntity === "users") {
      initialForm = { full_name: "", email: "", password: "", role: "student", is_active: true };
    }
    setForm(initialForm);
    setShowAddModal(true);
  };

  // Open Edit Modal
  const openEditModal = (record) => {
    setSelectedRecord(record);
    let initialForm = { ...record };
    // format dates if present
    if (record.expires_at) {
      initialForm.expires_at = new Date(record.expires_at).toISOString().slice(0, 16);
    }
    setForm(initialForm);
    setShowEditModal(true);
  };

  // Open Delete Confirmation
  const openDeleteModal = (record) => {
    setSelectedRecord(record);
    setShowDeleteModal(true);
  };

  // Open View Modal
  const openViewModal = (record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
  };

  // Handle Form Change
  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : (type === "number" ? parseFloat(value) : value)
    });
  };

  // Submit Create
  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const url = activeEntity === "users" ? "/register" : `/admin/crud/${activeEntity}`;
      const payload = activeEntity === "users" ? { ...form, agree: true, password: form.password || "Password123" } : form;
      const res = await apiClient.post(url, payload);
      if (res.data.success) {
        toast.success(`Created ${activeEntity} successfully!`);
        setShowAddModal(false);
        fetchRecords();
        fetchStats();
        fetchAnalytics();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to create ${activeEntity}`);
    }
  };

  // Submit Update
  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const url = activeEntity === "users" ? `/users/${selectedRecord.id}` : `/admin/crud/${activeEntity}/${selectedRecord.id}`;
      const res = await apiClient.put(url, form);
      if (res.data.success) {
        toast.success(`Updated ${activeEntity} successfully!`);
        setShowEditModal(false);
        fetchRecords();
        fetchStats();
        fetchAnalytics();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to update ${activeEntity}`);
    }
  };

  // Submit Delete
  const handleDelete = async () => {
    try {
      const url = activeEntity === "users" ? `/users/${selectedRecord.id}` : `/admin/crud/${activeEntity}/${selectedRecord.id}`;
      const res = await apiClient.delete(url);
      if (res.data.success) {
        toast.success(`Deleted ${activeEntity} successfully!`);
        setShowDeleteModal(false);
        fetchRecords();
        fetchStats();
        fetchAnalytics();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to delete ${activeEntity}. Keep in mind that related records might restrict deleting this.`);
    }
  };

  // Helpers to render table rows based on entity
  const renderTableHeader = () => {
    switch (activeEntity) {
      case "students":
        return (
          <>
            <th className="px-6 py-4">Student Details</th>
            <th className="px-6 py-4">Student ID</th>
            <th className="px-6 py-4">Department</th>
            <th className="px-6 py-4">Score</th>
            <th className="px-6 py-4">Courses</th>
            <th className="px-6 py-4">Status</th>
          </>
        );
      case "companies":
        return (
          <>
            <th className="px-6 py-4">Company Name</th>
            <th className="px-6 py-4">Industry</th>
            <th className="px-6 py-4">Website</th>
            <th className="px-6 py-4">Contact Email</th>
            <th className="px-6 py-4">Active</th>
          </>
        );
      case "jobs":
        return (
          <>
            <th className="px-6 py-4">Job Title</th>
            <th className="px-6 py-4">Company</th>
            <th className="px-6 py-4">Location</th>
            <th className="px-6 py-4">Salary Range</th>
            <th className="px-6 py-4">Status</th>
          </>
        );
      case "assessments":
        return (
          <>
            <th className="px-6 py-4">Assessment Title</th>
            <th className="px-6 py-4">Domain</th>
            <th className="px-6 py-4">Duration</th>
            <th className="px-6 py-4">Status</th>
          </>
        );
      case "applications":
        return (
          <>
            <th className="px-6 py-4">Candidate Name</th>
            <th className="px-6 py-4">Job Title</th>
            <th className="px-6 py-4">Company</th>
            <th className="px-6 py-4">Applied Date</th>
            <th className="px-6 py-4">Status</th>
          </>
        );
      case "users":
        return (
          <>
            <th className="px-6 py-4">User Details</th>
            <th className="px-6 py-4">Email</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Status</th>
            <th className="px-6 py-4">Verification</th>
          </>
        );
      default:
        return null;
    }
  };

  const renderTableRow = (record) => {
    const actionButtons = (
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <button
            onClick={() => openViewModal(record)}
            className="p-2 bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-blue-600 rounded-xl transition-all cursor-pointer border border-slate-100"
            title="View Details"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => openEditModal(record)}
            className="p-2 bg-slate-50 hover:bg-amber-50 text-slate-500 hover:text-amber-600 rounded-xl transition-all cursor-pointer border border-slate-100"
            title="Edit Record"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => openDeleteModal(record)}
            className="p-2 bg-slate-50 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-xl transition-all cursor-pointer border border-slate-100"
            title="Delete Record"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    );

    switch (activeEntity) {
      case "students":
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                  {record.name[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-800">{record.name}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{record.email}</p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4 text-slate-500 font-mono text-[11px]">{record.student_id}</td>
            <td className="px-6 py-4 text-slate-700 font-medium">{record.department?.code || "N/A"}</td>
            <td className="px-6 py-4 text-slate-700 font-bold">{record.performance_score}%</td>
            <td className="px-6 py-4 text-slate-500">{record.completed_courses}</td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.status === "Placed" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                record.status === "Active" ? "bg-blue-50 text-blue-700 border border-blue-100" :
                "bg-slate-100 text-slate-550 border border-slate-200"
              }`}>
                {record.status}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      case "companies":
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold text-sm">
                  {record.name[0].toUpperCase()}
                </div>
                <p className="font-bold text-slate-800">{record.name}</p>
              </div>
            </td>
            <td className="px-6 py-4 text-slate-600 font-medium">{record.industry || "N/A"}</td>
            <td className="px-6 py-4">
              {record.website ? (
                <a href={record.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                  {record.website.replace(/(^\w+:|^)\/\//, "")}
                </a>
              ) : "N/A"}
            </td>
            <td className="px-6 py-4 text-slate-500">{record.contact_email || "N/A"}</td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.is_active ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {record.is_active ? "Active" : "Inactive"}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      case "jobs":
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4 font-bold text-slate-800">{record.title}</td>
            <td className="px-6 py-4 text-slate-700 font-medium">{record.company?.name || "N/A"}</td>
            <td className="px-6 py-4 text-slate-650">{record.location || "N/A"}</td>
            <td className="px-6 py-4 text-slate-550 font-semibold">
              {record.salary_min && record.salary_max ? `$${record.salary_min}k - $${record.salary_max}k` : "N/A"}
            </td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.is_active ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {record.is_active ? "Active" : "Closed"}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      case "assessments":
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4 font-bold text-slate-800">{record.title}</td>
            <td className="px-6 py-4 text-slate-700 font-medium">{record.domain || "N/A"}</td>
            <td className="px-6 py-4 text-slate-550">{record.duration_minutes} Mins</td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.is_active ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {record.is_active ? "Active" : "Inactive"}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      case "applications":
        const applicantName = record.user?.pii?.full_name || record.user?.email?.split("@")[0] || "Candidate";
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div>
                <p className="font-bold text-slate-800">{applicantName}</p>
                <p className="text-[10px] text-slate-400 font-medium">{record.user?.email}</p>
              </div>
            </td>
            <td className="px-6 py-4 font-bold text-slate-850">{record.job?.title || "N/A"}</td>
            <td className="px-6 py-4 text-slate-650">{record.job?.company?.name || "N/A"}</td>
            <td className="px-6 py-4 text-slate-500 font-medium">
              {record.applied_at ? new Date(record.applied_at).toLocaleDateString() : "N/A"}
            </td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.status === "OFFERED" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" :
                record.status === "REJECTED" ? "bg-red-50 text-red-700 border border-red-100" :
                "bg-amber-50 text-amber-700 border border-amber-100"
              }`}>
                {record.status}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      case "users":
        return (
          <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center font-bold text-sm">
                  {(record.full_name || record.email)[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-slate-800">{record.full_name || "User"}</p>
                </div>
              </div>
            </td>
            <td className="px-6 py-4 text-slate-600 font-medium">{record.email}</td>
            <td className="px-6 py-4 text-slate-700 capitalize font-semibold">{record.role}</td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.is_active ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-red-50 text-red-700 border border-red-100"
              }`}>
                {record.is_active ? "Active" : "Suspended"}
              </span>
            </td>
            <td className="px-6 py-4">
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                record.is_verified ? "bg-green-50 text-green-700 border border-green-100" : "bg-amber-50 text-amber-700 border border-amber-100"
              }`}>
                {record.is_verified ? "Verified" : "Pending OTP"}
              </span>
            </td>
            {actionButtons}
          </tr>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in font-sans">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2.5">
            <Layers className="w-8 h-8 text-blue-600" />
            PlaceMux Record Center
          </h1>
          <p className="text-sm text-slate-500">
            Unified management dashboard with live KPIs, responsive charts, and search filters.
          </p>
        </div>
      </div>

      {/* Main navigation controls */}
      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("kpis")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "kpis" ? "border-blue-600 text-blue-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Overview KPIs
        </button>
        <button
          onClick={() => setActiveTab("analytics")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "analytics" ? "border-blue-600 text-blue-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          Analytics Graphs
        </button>
        <button
          onClick={() => setActiveTab("crud")}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === "crud" ? "border-blue-600 text-blue-600 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          CRUD Records
        </button>
      </div>

      {/* Overview / KPIs section */}
      {activeTab === "kpis" && (
        <div className="space-y-8 animate-fade-in">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-50/80 border border-blue-100/50 text-blue-600 flex items-center justify-center flex-shrink-0">
                <Layers className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Records</p>
                <p className="text-3xl font-black text-slate-800 mt-1">{stats.totalRecords}</p>
                <span className="text-[10px] text-slate-500 font-medium block mt-0.5">Sum of all entries</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50/80 border border-emerald-100/50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Records</p>
                <p className="text-3xl font-black text-slate-800 mt-1">{stats.activeRecords}</p>
                <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">Active candidates & roles</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-amber-50/80 border border-amber-100/50 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Activity className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Records</p>
                <p className="text-3xl font-black text-slate-800 mt-1">{stats.pendingRecords}</p>
                <span className="text-[10px] text-amber-600 font-medium block mt-0.5">Awaiting decision</span>
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50/80 border border-indigo-100/50 text-indigo-650 flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Completed Records</p>
                <p className="text-3xl font-black text-slate-800 mt-1">{stats.completedRecords}</p>
                <span className="text-[10px] text-indigo-600 font-medium block mt-0.5">Hired & closed files</span>
              </div>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="bg-white border border-slate-100 rounded-3xl p-8 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Info className="w-5 h-5 text-blue-600" />
              Repository Entity Breakdown
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {[
                { name: "Students", count: stats.details.students.total, active: stats.details.students.active, icon: <Users className="w-5 h-5 text-blue-500" />, bg: "bg-blue-50" },
                { name: "Companies", count: stats.details.companies.total, active: stats.details.companies.active, icon: <Briefcase className="w-5 h-5 text-purple-500" />, bg: "bg-purple-50" },
                { name: "Jobs", count: stats.details.jobs.total, active: stats.details.jobs.active, icon: <Briefcase className="w-5 h-5 text-emerald-500" />, bg: "bg-emerald-50" },
                { name: "Assessments", count: stats.details.assessments.total, active: stats.details.assessments.active, icon: <Clipboard className="w-5 h-5 text-amber-500" />, bg: "bg-amber-50" },
                { name: "Applications", count: stats.details.applications.total, pending: stats.details.applications.pending, icon: <Layers className="w-5 h-5 text-indigo-500" />, bg: "bg-indigo-50" }
              ].map((item) => (
                <div key={item.name} className="border border-slate-100 rounded-2xl p-5 hover:scale-[1.03] transition-all bg-slate-50/50">
                  <div className="flex items-center justify-between mb-4">
                    <span className={`p-2 rounded-xl ${item.bg}`}>{item.icon}</span>
                    <span className="text-xs font-mono font-bold text-slate-400">{item.name.toUpperCase()}</span>
                  </div>
                  <p className="text-2xl font-black text-slate-800">{item.count}</p>
                  <p className="text-[10px] text-slate-500 font-bold mt-1">
                    {item.name === "Applications" ? `${item.pending} Pending` : `${item.active} Active`}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analytics Graph Section */}
      {activeTab === "analytics" && (
        <div className="space-y-8 animate-fade-in">
          {/* Charts grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Status Distribution (Pie/Donut layout) */}
            <div className="lg:col-span-5 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-500" />
                  Application Status Distribution
                </h3>

                {analytics.statusDistribution.length === 0 ? (
                  <p className="text-slate-400 text-xs italic text-center py-12">No status data available.</p>
                ) : (
                  <div className="flex flex-col items-center gap-6">
                    {/* SVG Donut Chart */}
                    <div className="relative w-40 h-40">
                      <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                        <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="4" />
                        {(() => {
                          let totalScore = analytics.statusDistribution.reduce((acc, curr) => acc + curr.count, 0);
                          let accumulatedPercent = 0;
                          const colors = ["#3b82f6", "#10b981", "#f59e0b", "#6366f1", "#ef4444"];
                          
                          return analytics.statusDistribution.map((item, idx) => {
                            if (totalScore === 0) return null;
                            const percent = (item.count / totalScore) * 100;
                            const strokeDasharray = `${percent} ${100 - percent}`;
                            const strokeDashoffset = 100 - accumulatedPercent;
                            accumulatedPercent += percent;
                            return (
                              <circle
                                key={item.status}
                                cx="18"
                                cy="18"
                                r="15.915"
                                fill="none"
                                stroke={colors[idx % colors.length]}
                                strokeWidth="4"
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                                className="transition-all duration-500"
                              />
                            );
                          });
                        })()}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-slate-850">
                          {analytics.statusDistribution.reduce((a, b) => a + b.count, 0)}
                        </span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase">Applications</span>
                      </div>
                    </div>

                    {/* Legends */}
                    <div className="w-full grid grid-cols-2 gap-3.5">
                      {analytics.statusDistribution.map((item, idx) => {
                        const colors = ["bg-blue-500", "bg-emerald-500", "bg-amber-500", "bg-indigo-500", "bg-red-500"];
                        return (
                          <div key={item.status} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-100/50">
                            <span className={`w-2.5 h-2.5 rounded-full ${colors[idx % colors.length]} flex-shrink-0`}></span>
                            <div>
                              <p className="text-[10px] font-bold text-slate-450 uppercase">{item.status}</p>
                              <p className="text-xs font-black text-slate-850 mt-0.5">{item.count} Files</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Category Distribution (Bar Chart layout) */}
            <div className="lg:col-span-7 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Student Distribution by Department
                </h3>

                {analytics.categoryDistribution.length === 0 ? (
                  <p className="text-slate-400 text-xs italic text-center py-12">No category data available.</p>
                ) : (
                  <div className="space-y-5">
                    {analytics.categoryDistribution.map((item) => (
                      <div key={item.category} className="space-y-1.5">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-slate-700">{item.category}</span>
                          <span className="text-slate-500 font-semibold">{item.count} Students</span>
                        </div>
                        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                          {(() => {
                            const maxVal = Math.max(...analytics.categoryDistribution.map(d => d.count)) || 1;
                            const pct = (item.count / maxVal) * 100;
                            return (
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-indigo-650 rounded-full transition-all duration-700"
                                style={{ width: `${pct}%` }}
                              />
                            );
                          })()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Monthly trends chart (Line/Area graph) */}
          <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-650" />
              Monthly Creation Trends (Last 6 Months)
            </h3>

            {analytics.monthlyTrends.length === 0 ? (
              <p className="text-slate-400 text-xs italic text-center py-12">No trends data available.</p>
            ) : (
              <div className="space-y-6">
                <div className="relative w-full h-64 border-b border-l border-slate-200">
                  {/* SVG Line/Area Graph */}
                  <svg viewBox="0 0 800 240" className="w-full h-full overflow-visible">
                    {(() => {
                      const trends = analytics.monthlyTrends;
                      const maxVal = Math.max(...trends.flatMap(t => [t.students, t.jobs, t.applications])) || 1;
                      
                      const width = 800;
                      const height = 240;
                      const paddingX = 40;
                      const paddingY = 20;

                      const getPoints = (key) => {
                        return trends.map((item, idx) => {
                          const x = paddingX + (idx / (trends.length - 1)) * (width - paddingX * 2);
                          const y = height - paddingY - (item[key] / maxVal) * (height - paddingY * 2);
                          return `${x.toFixed(1)},${y.toFixed(1)}`;
                        }).join(" ");
                      };

                      return (
                        <>
                          {/* Y-axis gridlines */}
                          {[0.25, 0.5, 0.75, 1.0].map((tick) => {
                            const y = height - paddingY - tick * (height - paddingY * 2);
                            return (
                              <line
                                key={tick}
                                x1="0"
                                y1={y}
                                x2={width}
                                y2={y}
                                stroke="#f1f5f9"
                                strokeWidth="1"
                                strokeDasharray="4 4"
                              />
                            );
                          })}

                          {/* Student trend line */}
                          <polyline
                            fill="none"
                            stroke="#3b82f6"
                            strokeWidth="3.5"
                            points={getPoints("students")}
                            className="transition-all duration-500"
                          />

                          {/* Job trend line */}
                          <polyline
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="3.5"
                            points={getPoints("jobs")}
                            className="transition-all duration-500"
                          />

                          {/* Applications trend line */}
                          <polyline
                            fill="none"
                            stroke="#6366f1"
                            strokeWidth="3.5"
                            points={getPoints("applications")}
                            className="transition-all duration-500"
                          />
                        </>
                      );
                    })()}
                  </svg>
                  
                  {/* Axis labels */}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between px-2 translate-y-6 text-[10px] font-bold text-slate-450">
                    {analytics.monthlyTrends.map((t) => (
                      <span key={t.month}>{t.month}</span>
                    ))}
                  </div>
                </div>

                {/* Legend indicator */}
                <div className="flex flex-wrap gap-5 justify-center pt-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-650">
                    <span className="w-3.5 h-1.5 bg-blue-500 rounded-full"></span>
                    <span>Students Enrolled</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-650">
                    <span className="w-3.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    <span>Jobs Created</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-650">
                    <span className="w-3.5 h-1.5 bg-indigo-500 rounded-full"></span>
                    <span>Applications Filed</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CRUD Records Registry Section */}
      {activeTab === "crud" && (
        <div className="space-y-6 animate-fade-in">
          {/* Entity choice tabs */}
          <div className="flex flex-wrap gap-2.5">
            {[
              { id: "students", label: "Students", icon: <Users className="w-4 h-4" /> },
              { id: "companies", label: "Companies", icon: <Briefcase className="w-4 h-4" /> },
              { id: "jobs", label: "Jobs", icon: <Briefcase className="w-4 h-4" /> },
              { id: "assessments", label: "Assessments", icon: <Clipboard className="w-4 h-4" /> },
              { id: "applications", label: "Applications", icon: <Layers className="w-4 h-4" /> },
              { id: "users", label: "System Users", icon: <Users className="w-4 h-4" /> }
            ].map((ent) => (
              <button
                key={ent.id}
                onClick={() => handleEntityChange(ent.id)}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  activeEntity === ent.id
                    ? "bg-slate-800 border-slate-800 text-white shadow-md shadow-slate-900/10"
                    : "bg-white border-slate-200 text-slate-500 hover:text-slate-850 hover:bg-slate-50"
                }`}
              >
                {ent.icon}
                <span>{ent.label}</span>
              </button>
            ))}
          </div>

          {/* Search, filters, add records */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
            <form onSubmit={handleSearchSubmit} className="w-full md:w-auto flex-1 flex flex-col sm:flex-row items-center gap-3">
              {/* Search text */}
              <div className="w-full sm:w-80 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Search className="w-4.5 h-4.5 text-slate-450" />
                <input
                  type="text"
                  placeholder={`Search ${activeEntity}...`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs outline-none text-slate-700 placeholder-slate-400 bg-transparent"
                />
              </div>

              {/* Status Filters */}
              {activeEntity === "students" && (
                <div className="w-full sm:w-44 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-450" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold border-none cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Placed">Placed</option>
                  </select>
                </div>
              )}

              {(activeEntity === "companies" || activeEntity === "jobs" || activeEntity === "assessments") && (
                <div className="w-full sm:w-44 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-450" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold border-none cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              )}

              {activeEntity === "applications" && (
                <div className="w-full sm:w-44 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-450" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold border-none cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="APPLIED">Applied</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="INTERVIEWED">Interviewed</option>
                    <option value="OFFERED">Offered</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              )}

              {/* Category Filters */}
              {activeEntity === "students" && (
                <div className="w-full sm:w-48 bg-slate-50/80 border border-slate-150 rounded-2xl px-4 py-2 flex items-center gap-1">
                  <Filter className="w-4 h-4 text-slate-450" />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full text-xs outline-none text-slate-700 bg-transparent font-semibold border-none cursor-pointer"
                  >
                    <option value="">All Departments</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="submit"
                className="hidden sm:inline-block px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Go
              </button>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-blue-600 hover:underline font-bold"
              >
                Reset
              </button>
            </form>

            <button
              onClick={openCreateModal}
              className="w-full md:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-5 py-2.5 rounded-xl shadow-md shadow-blue-500/10 cursor-pointer transition-all hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" /> Add Record
            </button>
          </div>

          {/* Records Table */}
          <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
            {loading ? (
              <div className="p-16 text-center text-slate-450 font-bold flex flex-col items-center justify-center gap-2">
                <span className="inline-block animate-spin text-2xl">🌀</span>
                <span className="text-xs">Fetching registry data...</span>
              </div>
            ) : records.length === 0 ? (
              <div className="p-16 text-center text-slate-400 font-bold text-xs">
                No matching record logs found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10px] font-black uppercase tracking-wider">
                      {renderTableHeader()}
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                    {records.map((rec) => renderTableRow(rec))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <p className="text-xs text-slate-400 font-semibold">
              Showing <span className="font-bold text-slate-700">{records.length}</span> of <span className="font-bold text-slate-700">{total}</span> records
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

              <select
                value={limit}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value));
                  setPage(1);
                }}
                className="ml-2 text-xs border border-slate-200 rounded-xl px-2 py-1 bg-white outline-none cursor-pointer"
              >
                <option value="5">5 / Page</option>
                <option value="10">10 / Page</option>
                <option value="25">25 / Page</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* CRUD Overlay Modals */}

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Plus className="w-5 h-5 text-blue-600" />
                Register New {activeEntity.slice(0, -1)}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4 overflow-y-auto flex-1 text-left">
              {activeEntity === "students" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Student ID *</label>
                    <input
                      type="text"
                      name="student_id"
                      required
                      value={form.student_id || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. STU001"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name || ""}
                      onChange={handleFormChange}
                      placeholder="Enter student name"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email || ""}
                      onChange={handleFormChange}
                      placeholder="student@example.edu"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. +91 9876543210"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Department *</label>
                    <select
                      name="department_id"
                      required
                      value={form.department_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Performance Score (0-100)</label>
                    <input
                      type="number"
                      name="performance_score"
                      value={form.performance_score || 0}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Completed Courses</label>
                    <input
                      type="number"
                      name="completed_courses"
                      value={form.completed_courses || 0}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Status *</label>
                    <select
                      name="status"
                      value={form.status || "Active"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Placed">Placed</option>
                    </select>
                  </div>
                </>
              )}

              {activeEntity === "companies" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Company Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. Google"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Industry</label>
                    <input
                      type="text"
                      name="industry"
                      value={form.industry || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. Software & Tech"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Website URL</label>
                    <input
                      type="text"
                      name="website"
                      value={form.website || ""}
                      onChange={handleFormChange}
                      placeholder="https://example.com"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Contact Email</label>
                    <input
                      type="email"
                      name="contact_email"
                      value={form.contact_email || ""}
                      onChange={handleFormChange}
                      placeholder="jobs@company.com"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Partnership</label>
                  </div>
                </>
              )}

              {activeEntity === "jobs" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Associated Company *</label>
                    <select
                      name="company_id"
                      required
                      value={form.company_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {companiesMetadata.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      value={form.title || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. Senior Backend Engineer"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Location</label>
                    <input
                      type="text"
                      name="location"
                      value={form.location || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. Hyderabad / Remote"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Min Salary ($k/yr)</label>
                      <input
                        type="number"
                        name="salary_min"
                        value={form.salary_min || 0}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Max Salary ($k/yr)</label>
                      <input
                        type="number"
                        name="salary_max"
                        value={form.salary_max || 0}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Description</label>
                    <textarea
                      name="description"
                      rows="3"
                      value={form.description || ""}
                      onChange={handleFormChange}
                      placeholder="Enter job roles and responsibilities"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Job Listing</label>
                  </div>
                </>
              )}

              {activeEntity === "assessments" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Assessment Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      value={form.title || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. JavaScript Core assessment"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Domain</label>
                    <input
                      type="text"
                      name="domain"
                      value={form.domain || ""}
                      onChange={handleFormChange}
                      placeholder="e.g. Frontend Development"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Duration (Minutes)</label>
                    <input
                      type="number"
                      name="duration_minutes"
                      value={form.duration_minutes || 60}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Description</label>
                    <textarea
                      name="description"
                      rows="3"
                      value={form.description || ""}
                      onChange={handleFormChange}
                      placeholder="Enter assessment details"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Assessment</label>
                  </div>
                </>
              )}

              {activeEntity === "applications" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Linked Student User *</label>
                    <select
                      name="user_id"
                      required
                      value={form.user_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {studentsMetadata.map((s) => (
                        <option key={s.id} value={s.user_id}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Select Job Posting *</label>
                    <select
                      name="job_id"
                      required
                      value={form.job_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {jobsMetadata.map((j) => (
                        <option key={j.id} value={j.id}>{j.title} ({j.company?.name})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Application Status *</label>
                    <select
                      name="status"
                      required
                      value={form.status || "APPLIED"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="INTERVIEWED">Interviewed</option>
                      <option value="OFFERED">Offered</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </>
              )}

              {activeEntity === "users" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="full_name"
                      required
                      value={form.full_name || ""}
                      onChange={handleFormChange}
                      placeholder="Enter user full name"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email || ""}
                      onChange={handleFormChange}
                      placeholder="user@example.com"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Password *</label>
                    <input
                      type="password"
                      name="password"
                      required
                      value={form.password || ""}
                      onChange={handleFormChange}
                      placeholder="Set initial password"
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">System Role *</label>
                    <select
                      name="role"
                      required
                      value={form.role || "student"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="student">Student</option>
                      <option value="instructor">Instructor</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active_add"
                      checked={form.is_active !== false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active_add" className="text-xs font-bold text-slate-650 cursor-pointer">Active Account</label>
                  </div>
                </>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 flex-shrink-0">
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
                  Register Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-blue-600" />
                Edit {activeEntity.slice(0, -1)} Detail
              </h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleUpdate} className="p-6 space-y-4 overflow-y-auto flex-1 text-left">
              {activeEntity === "students" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Student ID *</label>
                    <input
                      type="text"
                      name="student_id"
                      required
                      value={form.student_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      name="phone"
                      value={form.phone || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Department *</label>
                    <select
                      name="department_id"
                      required
                      value={form.department_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Performance Score (0-100)</label>
                    <input
                      type="number"
                      name="performance_score"
                      value={form.performance_score || 0}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Completed Courses</label>
                    <input
                      type="number"
                      name="completed_courses"
                      value={form.completed_courses || 0}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Status *</label>
                    <select
                      name="status"
                      value={form.status || "Active"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Placed">Placed</option>
                    </select>
                  </div>
                </>
              )}

              {activeEntity === "companies" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Company Name *</label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={form.name || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Industry</label>
                    <input
                      type="text"
                      name="industry"
                      value={form.industry || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Website URL</label>
                    <input
                      type="text"
                      name="website"
                      value={form.website || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Contact Email</label>
                    <input
                      type="email"
                      name="contact_email"
                      value={form.contact_email || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Partnership</label>
                  </div>
                </>
              )}

              {activeEntity === "jobs" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Associated Company *</label>
                    <select
                      name="company_id"
                      required
                      value={form.company_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {companiesMetadata.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Job Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      value={form.title || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Location</label>
                    <input
                      type="text"
                      name="location"
                      value={form.location || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Min Salary ($k/yr)</label>
                      <input
                        type="number"
                        name="salary_min"
                        value={form.salary_min || 0}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Max Salary ($k/yr)</label>
                      <input
                        type="number"
                        name="salary_max"
                        value={form.salary_max || 0}
                        onChange={handleFormChange}
                        className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Description</label>
                    <textarea
                      name="description"
                      rows="3"
                      value={form.description || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Job Listing</label>
                  </div>
                </>
              )}

              {activeEntity === "assessments" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Assessment Title *</label>
                    <input
                      type="text"
                      name="title"
                      required
                      value={form.title || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Domain</label>
                    <input
                      type="text"
                      name="domain"
                      value={form.domain || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Duration (Minutes)</label>
                    <input
                      type="number"
                      name="duration_minutes"
                      value={form.duration_minutes || 60}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Description</label>
                    <textarea
                      name="description"
                      rows="3"
                      value={form.description || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active"
                      checked={form.is_active || false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active" className="text-xs font-bold text-slate-650 cursor-pointer">Active Assessment</label>
                  </div>
                </>
              )}

              {activeEntity === "applications" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Linked Student User *</label>
                    <select
                      name="user_id"
                      required
                      value={form.user_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {studentsMetadata.map((s) => (
                        <option key={s.id} value={s.user_id}>{s.name} ({s.email})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Select Job Posting *</label>
                    <select
                      name="job_id"
                      required
                      value={form.job_id || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      {jobsMetadata.map((j) => (
                        <option key={j.id} value={j.id}>{j.title} ({j.company?.name})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Application Status *</label>
                    <select
                      name="status"
                      required
                      value={form.status || "APPLIED"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="INTERVIEWED">Interviewed</option>
                      <option value="OFFERED">Offered</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  </div>
                </>
              )}

              {activeEntity === "users" && (
                <>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name *</label>
                    <input
                      type="text"
                      name="full_name"
                      required
                      value={form.full_name || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={form.email || ""}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">System Role *</label>
                    <select
                      name="role"
                      required
                      value={form.role || "student"}
                      onChange={handleFormChange}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs bg-slate-50/50"
                    >
                      <option value="student">Student</option>
                      <option value="instructor">Instructor</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      id="is_active_edit"
                      checked={form.is_active !== false}
                      onChange={handleFormChange}
                      className="w-4 h-4 text-blue-600 border-slate-200 rounded"
                    />
                    <label htmlFor="is_active_edit" className="text-xs font-bold text-slate-650 cursor-pointer">Active Account Status</label>
                  </div>
                </>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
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

      {/* VIEW MODAL */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-600" />
                {activeEntity.slice(0, -1).toUpperCase()} Record Details
              </h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-left">
              {activeEntity === "students" && (
                <div className="space-y-3">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-black text-lg">
                      {selectedRecord.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800 text-base">{selectedRecord.name}</p>
                      <p className="text-xs text-slate-400 font-semibold">{selectedRecord.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-650">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Student ID</span>
                      <span className="font-mono text-slate-850">{selectedRecord.student_id}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Department</span>
                      <span className="text-slate-850">{selectedRecord.department?.name || "General"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Performance Score</span>
                      <span className="text-slate-850">{selectedRecord.performance_score}%</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Completed Courses</span>
                      <span className="text-slate-850">{selectedRecord.completed_courses} Modules</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Status</span>
                      <span className="text-slate-850 font-bold">{selectedRecord.status}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeEntity === "companies" && (
                <div className="space-y-3 text-xs font-semibold text-slate-650">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800 text-base">
                    {selectedRecord.name}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Industry</span>
                      <span className="text-slate-850">{selectedRecord.industry || "N/A"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Contact Email</span>
                      <span className="text-slate-850">{selectedRecord.contact_email || "N/A"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Website</span>
                      <span className="text-slate-850">{selectedRecord.website || "N/A"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Partnership Status</span>
                      <span className="text-slate-850 font-bold">{selectedRecord.is_active ? "Active" : "Inactive"}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeEntity === "jobs" && (
                <div className="space-y-3 text-xs font-semibold text-slate-650">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <p className="font-extrabold text-slate-800 text-base">{selectedRecord.title}</p>
                    <p className="text-xs text-slate-400 mt-1 font-bold">Company: {selectedRecord.company?.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Location</span>
                      <span className="text-slate-850">{selectedRecord.location || "N/A"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Salary Range</span>
                      <span className="text-slate-850">
                        {selectedRecord.salary_min && selectedRecord.salary_max ? `$${selectedRecord.salary_min}k - $${selectedRecord.salary_max}k` : "N/A"}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Description</span>
                      <p className="text-slate-700 leading-relaxed font-normal mt-1">{selectedRecord.description || "No description provided."}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Requirements</span>
                      <p className="text-slate-700 leading-relaxed font-normal mt-1">{selectedRecord.requirements || "No requirements listed."}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeEntity === "assessments" && (
                <div className="space-y-3 text-xs font-semibold text-slate-650">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-800 text-base">
                    {selectedRecord.title}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Domain</span>
                      <span className="text-slate-850">{selectedRecord.domain || "N/A"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Duration</span>
                      <span className="text-slate-850">{selectedRecord.duration_minutes} Minutes</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Description</span>
                      <p className="text-slate-700 leading-relaxed font-normal mt-1">{selectedRecord.description || "No description."}</p>
                    </div>
                  </div>
                </div>
              )}

              {activeEntity === "applications" && (
                <div className="space-y-3 text-xs font-semibold text-slate-650">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                    <p className="font-extrabold text-slate-855 text-base">{selectedRecord.job?.title}</p>
                    <p className="text-xs text-slate-400 mt-1 font-bold">Company: {selectedRecord.job?.company?.name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Candidate Details</span>
                      <span className="text-slate-850 font-bold block mt-0.5">
                        {selectedRecord.user?.pii?.full_name || selectedRecord.user?.email?.split("@")[0]}
                      </span>
                      <span className="text-[10px] text-slate-500 font-medium">{selectedRecord.user?.email}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Applied Date</span>
                      <span className="text-slate-850">
                        {selectedRecord.applied_at ? new Date(selectedRecord.applied_at).toLocaleDateString() : "N/A"}
                      </span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Status</span>
                      <span className="text-slate-850 font-bold">{selectedRecord.status}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeEntity === "users" && (
                <div className="space-y-3 text-xs font-semibold text-slate-650">
                  <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-650 flex items-center justify-center font-black text-lg">
                      {(selectedRecord.full_name || selectedRecord.email)[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-extrabold text-slate-800 text-base">{selectedRecord.full_name || "User"}</p>
                      <p className="text-xs text-slate-400 font-semibold">{selectedRecord.email}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Assigned Role</span>
                      <span className="text-slate-850 font-bold capitalize">{selectedRecord.role}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Account Status</span>
                      <span className="text-slate-850 font-bold">{selectedRecord.is_active ? "Active" : "Suspended"}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl col-span-2">
                      <span className="text-[10px] text-slate-400 block mb-0.5">Verification Status</span>
                      <span className="text-slate-850 font-bold">{selectedRecord.is_verified ? "OTP Verified" : "Pending OTP Verification"}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowViewModal(false)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-all"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-650 flex items-center justify-center mx-auto border border-red-100">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-extrabold text-slate-850">Confirm Delete Action</h4>
                <p className="text-xs text-slate-450 font-semibold leading-relaxed">
                  Are you sure you want to permanently delete this {activeEntity.slice(0, -1)} entry?
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-center gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="w-full py-2.5 border border-slate-200 hover:border-slate-350 text-slate-650 font-bold rounded-xl text-xs cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs cursor-pointer transition-all shadow-md shadow-red-500/10"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagementDashboard;
