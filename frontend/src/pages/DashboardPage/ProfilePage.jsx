import React, { useState, useRef, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../../hooks/useRedux";
import apiClient from "../../api/client";
import { User, Mail, Phone, Calendar, Briefcase, GraduationCap, Plus, Code, MapPin, Award, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";

const ProfilePage = () => {
  const { user } = useAppSelector((s) => s.auth);
  
  const [accountProfile, setAccountProfile] = useState(null);
  
  const [skills, setSkills] = useState([
    "JavaScript", "React.js", "Node.js", "Express", "PostgreSQL", "Data Structures", "Algorithms", "Tailwind CSS"
  ]);
  const [newSkill, setNewSkill] = useState("");

  // Personal details state
  const [personal, setPersonal] = useState({
    fullName: user?.full_name || "Arjun Kumar",
    email: user?.email || "arjun.kumar@placement.edu",
    phone: "+91 98765 43210",
    ageGender: "21 Years • Male",
    location: "Bengaluru, Karnataka, India"
  });
  const [isEditingPersonal, setIsEditingPersonal] = useState(false);

  // Academic details state
  const [academic, setAcademic] = useState({
    institute: "Institute of Technology & Engineering",
    degree: "B.Tech in Computer Science",
    classOf: "2026",
    cgpa: "8.76",
    twelfthSchool: "St. Joseph's Academy",
    twelfthPercentage: "94.2%",
    tenthSchool: "DPS Public School",
    tenthCgpa: "9.8"
  });
  const [isEditingAcademic, setIsEditingAcademic] = useState(false);

  // Dropdown options and selections
  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedCollegeId, setSelectedCollegeId] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState("");

  useEffect(() => {
    // Fetch colleges metadata
    apiClient.get("/public/colleges")
      .then(res => {
        if (res.data?.success) {
          setColleges(res.data.data.colleges || []);
        }
      })
      .catch(err => console.error("Error loading colleges:", err));

    // Fetch departments metadata
    apiClient.get("/public/departments")
      .then(res => {
        if (res.data?.success) {
          setDepartments(res.data.data.departments || []);
        }
      })
      .catch(err => console.error("Error loading departments:", err));

    // Fetch account details
    apiClient.get("/profile")
      .then(res => {
        if (res.data?.success) {
          setAccountProfile(res.data.data);
        }
      })
      .catch(err => console.error("Error loading account profile:", err));
  }, []);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await apiClient.get("/student/profile");
        const u = res.data.data.user;
        if (u) {
          setPersonal({
            fullName: u.pii?.full_name || u.email.split("@")[0],
            email: u.email,
            phone: u.pii?.phone || "",
            ageGender: "21 Years • Male",
            location: u.profile?.location || "Bengaluru, Karnataka, India",
          });
          if (u.profile) {
            setAcademic({
              institute: u.profile.college?.name || u.profile.college_name || "Institute of Technology & Engineering",
              degree: u.profile.department?.name || u.profile.degree || "B.Tech in Computer Science",
              classOf: u.profile.graduation_year ? String(u.profile.graduation_year) : "2026",
              cgpa: u.profile.cgpa ? String(u.profile.cgpa) : "",
              twelfthSchool: u.profile.twelfth_school || "St. Joseph's Academy",
              twelfthPercentage: u.profile.twelfth_percentage || "94.2%",
              tenthSchool: u.profile.tenth_school || "DPS Public School",
              tenthCgpa: u.profile.tenth_cgpa || "9.8",
            });
            setSelectedCollegeId(u.profile.college_id || "");
            setSelectedDeptId(u.profile.department_id || "");
            if (u.profile.skills && u.profile.skills.length > 0) {
              setSkills(u.profile.skills);
            }
          }
        }
      } catch (err) {
        console.warn("Failed to fetch profile from server, using default profile.");
      }
    };
    if (user?.role === "student") {
      fetchProfile();
    } else {
      setPersonal({
        fullName: user?.full_name || "Enterprise Partner",
        email: user?.email || "",
        phone: "",
        ageGender: "N/A",
        location: "India"
      });
    }
  }, [user]);


  // Project details state
  const [projects, setProjects] = useState([
    {
      title: "PlaceMux - Unified Placements Portal",
      description: "A secure, compliant, and multi-tenant placement dashboard supporting Students, College Officers, and Corporate Recruiters.",
      tech: ["React", "Redux Toolkit", "Express", "Prisma", "PostgreSQL"],
      link: "github.com/student/placemux"
    },
    {
      title: "VayuGuard - Air Quality Intelligence SaaS",
      description: "Real-time PM2.5 tracking platform with predictive health metrics, maps engine, and offline-first sensor syncing.",
      tech: ["React-Leaflet", "Node.js", "Express", "Mongoose", "MongoDB"],
      link: "github.com/student/vayuguard"
    }
  ]);

  const [isAddingProject, setIsAddingProject] = useState(false);
  const [editingProjectIdx, setEditingProjectIdx] = useState(null);
  const [projectForm, setProjectForm] = useState({ title: "", description: "", tech: "", link: "" });

  const [attachedResume, setAttachedResume] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const fileInputRef = useRef(null);

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error("Skill already exists!");
      return;
    }
    const updated = [...skills, newSkill.trim()];
    try {
      await apiClient.patch("/student/profile", { skills: updated });
      setSkills(updated);
      setNewSkill("");
      toast.success("Skill added successfully!");
    } catch (err) {
      toast.error("Failed to add skill.");
    }
  };

  const handleRemoveSkill = async (skillToRemove) => {
    const updated = skills.filter(s => s !== skillToRemove);
    try {
      await apiClient.patch("/student/profile", { skills: updated });
      setSkills(updated);
      toast.success("Skill removed!");
    } catch (err) {
      toast.error("Failed to remove skill.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Resume file size must be less than 5MB!");
      return;
    }

    setUploadingResume(true);
    setTimeout(() => {
      setAttachedResume({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB"
      });
      setUploadingResume(false);
      toast.success("Resume attached successfully!");
    }, 1200);
  };

  const handleRemoveResume = () => {
    setAttachedResume(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    toast.info("Resume attachment removed.");
  };

  // CRUD actions for Projects
  const handleProjectSubmit = (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      toast.error("Project title is required!");
      return;
    }
    const techArray = projectForm.tech.split(",").map(t => t.trim()).filter(Boolean);
    const newProj = {
      title: projectForm.title,
      description: projectForm.description,
      tech: techArray,
      link: projectForm.link || "#"
    };

    if (editingProjectIdx !== null) {
      const updated = [...projects];
      updated[editingProjectIdx] = newProj;
      setProjects(updated);
      setEditingProjectIdx(null);
      toast.success("Project updated successfully!");
    } else {
      setProjects([...projects, newProj]);
      setIsAddingProject(false);
      toast.success("New project added!");
    }
    setProjectForm({ title: "", description: "", tech: "", link: "" });
  };

  const handleStartEditProject = (idx) => {
    const proj = projects[idx];
    setProjectForm({
      title: proj.title,
      description: proj.description,
      tech: proj.tech.join(", "),
      link: proj.link
    });
    setEditingProjectIdx(idx);
    setIsAddingProject(false);
  };

  const handleDeleteProject = (idx) => {
    setProjects(projects.filter((_, i) => i !== idx));
    toast.success("Project deleted successfully!");
  };

  const handleCancelProjectForm = () => {
    setIsAddingProject(false);
    setEditingProjectIdx(null);
    setProjectForm({ title: "", description: "", tech: "", link: "" });
  };

  const handleSavePersonal = async (e) => {
    e.preventDefault();
    try {
      await apiClient.patch("/student/profile", {
        full_name: personal.fullName,
        phone: personal.phone,
      });
      setIsEditingPersonal(false);
      toast.success("Saved personal details!");
    } catch (err) {
      toast.error("Failed to save personal details.");
    }
  };

  const handleSaveAcademic = async (e) => {
    e.preventDefault();
    try {
      await apiClient.patch("/student/profile", {
        cgpa: parseFloat(academic.cgpa) || undefined,
        graduation_year: parseInt(academic.classOf) || undefined,
        college_id: selectedCollegeId || undefined,
        department_id: selectedDeptId || undefined,
      });
      setIsEditingAcademic(false);
      toast.success("Saved academic credentials!");

      // Sync local academic display text
      const chosenCollege = colleges.find(c => c.id === selectedCollegeId);
      const chosenDept = departments.find(d => d.id === selectedDeptId);
      setAcademic(prev => ({
        ...prev,
        institute: chosenCollege ? chosenCollege.name : prev.institute,
        degree: chosenDept ? chosenDept.name : prev.degree
      }));
    } catch (err) {
      toast.error("Failed to save academic credentials.");
    }
  };

  if (user?.role !== "student") {
    return (
      <div className="flex flex-col gap-8 max-w-2xl mx-auto pb-12 animate-fade-in">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
            User Profile
          </h1>
          <p className="text-sm text-slate-500">
            View your account information and login details.
          </p>
        </div>

        {/* Card: Account Info */}
        <div className="bg-white border border-slate-100 rounded-3xl shadow-lg p-8">
          <div className="flex items-center gap-6 pb-6 border-b border-slate-100 mb-6">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-extrabold text-2xl border-4 border-blue-50 shadow-inner">
              {accountProfile?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h4 className="text-2xl font-bold text-slate-800">{accountProfile?.name || user?.full_name || "User"}</h4>
              <p className="text-sm text-slate-400 font-semibold capitalize mt-0.5">{accountProfile?.role || user?.role}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Email Address</label>
                <p className="text-sm font-semibold text-slate-700">{accountProfile?.email || user?.email}</p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Role Assigned</label>
                <p className="text-sm font-semibold text-slate-700 capitalize">{accountProfile?.role || user?.role}</p>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Account Status</label>
                <div>
                  <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
                    accountProfile?.account_status === "Active" 
                      ? "bg-green-50 text-green-700 border border-green-150" 
                      : "bg-red-50 text-red-700 border border-red-150"
                  }`}>
                    {accountProfile?.account_status || "Active"}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Last Login Time</label>
                <p className="text-xs text-slate-500 font-semibold">
                  {accountProfile?.last_login_time 
                    ? new Date(accountProfile.last_login_time).toLocaleString() 
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
          My Profile Builder
        </h1>
        <p className="text-sm text-slate-500">
          Manage your placement resume, academic verification, and professional skills.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Personal details & Resume */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Card: Personal Details */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Personal Information
              </h3>
              <button 
                onClick={() => setIsEditingPersonal(!isEditingPersonal)}
                className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1"
              >
                {isEditingPersonal ? "Cancel" : <><Edit className="w-3 h-3" /> Edit Info</>}
              </button>
            </div>

            {isEditingPersonal ? (
              <form onSubmit={handleSavePersonal} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={personal.fullName}
                      onChange={(e) => setPersonal({ ...personal, fullName: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Email Address</label>
                    <input
                      type="email"
                      value={personal.email}
                      onChange={(e) => setPersonal({ ...personal, email: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={personal.phone}
                      onChange={(e) => setPersonal({ ...personal, phone: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Age / Gender</label>
                    <input
                      type="text"
                      value={personal.ageGender}
                      onChange={(e) => setPersonal({ ...personal, ageGender: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Location</label>
                    <input
                      type="text"
                      value={personal.location}
                      onChange={(e) => setPersonal({ ...personal, location: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  Save Personal Details
                </button>
              </form>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-100">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-extrabold text-2xl border-4 border-blue-50 shadow-inner">
                    {personal.fullName?.[0]?.toUpperCase() || "A"}
                  </div>
                  <div className="text-center sm:text-left">
                    <h4 className="text-xl font-bold text-slate-800">{personal.fullName}</h4>
                    <p className="text-sm text-slate-400 font-medium capitalize mt-0.5">{user?.role || "Student"}</p>
                    <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                      <span className="text-[10px] font-bold px-2.5 py-1 bg-green-50 text-green-700 border border-green-150 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Verified Student
                      </span>
                      <span className="text-[10px] font-bold px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-150 rounded-full">
                        DPDP Consented
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                  <div className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-slate-500">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Email Address</p>
                      <p className="text-xs font-bold text-slate-700">{personal.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-slate-500">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Phone Number</p>
                      <p className="text-xs font-bold text-slate-700">{personal.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-slate-500">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Age / Gender</p>
                      <p className="text-xs font-bold text-slate-700">{personal.ageGender}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 p-3 bg-slate-50 rounded-xl border border-slate-100/50">
                    <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm text-slate-500">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Location</p>
                      <p className="text-xs font-bold text-slate-700">{personal.location}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Card: Academic Information */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-purple-600" />
                Academic Credentials
              </h3>
              <button 
                onClick={() => setIsEditingAcademic(!isEditingAcademic)}
                className="text-xs bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1"
              >
                {isEditingAcademic ? "Cancel" : <><Edit className="w-3 h-3" /> Edit Academics</>}
              </button>
            </div>
            
            {isEditingAcademic ? (
              <form onSubmit={handleSaveAcademic} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">College Selection</label>
                    <select
                      value={selectedCollegeId}
                      onChange={(e) => setSelectedCollegeId(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50 cursor-pointer"
                    >
                      <option value="">-- Choose College --</option>
                      {colleges.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Branch Selection</label>
                    <select
                      value={selectedDeptId}
                      onChange={(e) => setSelectedDeptId(e.target.value)}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50 cursor-pointer"
                    >
                      <option value="">-- Choose Branch --</option>
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Class Of (Year)</label>
                    <input
                      type="text"
                      value={academic.classOf}
                      onChange={(e) => setAcademic({ ...academic, classOf: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">Current CGPA</label>
                    <input
                      type="text"
                      value={academic.cgpa}
                      onChange={(e) => setAcademic({ ...academic, cgpa: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">12th Grade School</label>
                    <input
                      type="text"
                      value={academic.twelfthSchool}
                      onChange={(e) => setAcademic({ ...academic, twelfthSchool: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">12th Percentage</label>
                    <input
                      type="text"
                      value={academic.twelfthPercentage}
                      onChange={(e) => setAcademic({ ...academic, twelfthPercentage: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">10th Grade School</label>
                    <input
                      type="text"
                      value={academic.tenthSchool}
                      onChange={(e) => setAcademic({ ...academic, tenthSchool: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-400 block mb-1">10th CGPA</label>
                    <input
                      type="text"
                      value={academic.tenthCgpa}
                      onChange={(e) => setAcademic({ ...academic, tenthCgpa: e.target.value })}
                      className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-purple-500 bg-slate-50/50"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="px-5 py-2 bg-purple-650 hover:bg-purple-700 text-white font-bold rounded-xl text-xs shadow-md shadow-purple-500/10 cursor-pointer"
                >
                  Save Academic Details
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className="flex gap-4 p-4 border border-slate-100 rounded-2xl bg-slate-50/50">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-xl text-purple-600 flex-shrink-0">
                    🏫
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-base font-bold text-slate-800">{academic.institute}</h4>
                    <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-500 font-semibold">
                      <span>Degree: {academic.degree}</span>
                      <span>Class of {academic.classOf}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-150 rounded-full">
                        CGPA: {academic.cgpa} / 10.0
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">
                        Section A
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 border border-slate-100 rounded-xl bg-white flex flex-col justify-between">
                    <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Senior Secondary (12th)</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">{academic.twelfthSchool}</p>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">Percentage: {academic.twelfthPercentage} (CBSE)</p>
                  </div>

                  <div className="p-4 border border-slate-100 rounded-xl bg-white flex flex-col justify-between">
                    <p className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Secondary (10th)</p>
                    <p className="text-sm font-bold text-slate-800 mt-1">{academic.tenthSchool}</p>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">CGPA: {academic.tenthCgpa} / 10.0 (CBSE)</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card: Projects */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                Featured Projects
              </h3>
              {!isAddingProject && editingProjectIdx === null && (
                <button 
                  onClick={() => {
                    setIsAddingProject(true);
                    setEditingProjectIdx(null);
                    setProjectForm({ title: "", description: "", tech: "", link: "" });
                  }}
                  className="text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-750 font-extrabold px-3.5 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Project
                </button>
              )}
            </div>
            
            {/* Project Inline Form (for Adding or Editing) */}
            {(isAddingProject || editingProjectIdx !== null) && (
              <form onSubmit={handleProjectSubmit} className="mb-6 p-5 border border-indigo-100 bg-indigo-50/10 rounded-2xl space-y-4 animate-fade-in">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-950">
                  {editingProjectIdx !== null ? "Edit Project Details" : "Add New Project"}
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase text-slate-400 block mb-1">Project Title</label>
                    <input
                      type="text"
                      value={projectForm.title}
                      onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                      placeholder="e.g. PlaceMux Unified Placements Portal"
                      className="w-full px-3.5 py-2 border border-slate-250 rounded-xl outline-none text-xs focus:border-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-slate-400 block mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      placeholder="Enter a brief summary of the implementation achievements..."
                      className="w-full px-3.5 py-2 border border-slate-250 rounded-xl outline-none text-xs focus:border-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-slate-400 block mb-1">Tech Stack (comma separated)</label>
                    <input
                      type="text"
                      value={projectForm.tech}
                      onChange={(e) => setProjectForm({ ...projectForm, tech: e.target.value })}
                      placeholder="React, Redux, Node.js, PostgreSQL"
                      className="w-full px-3.5 py-2 border border-slate-250 rounded-xl outline-none text-xs focus:border-indigo-500 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase text-slate-400 block mb-1">Github / Live Link</label>
                    <input
                      type="text"
                      value={projectForm.link}
                      onChange={(e) => setProjectForm({ ...projectForm, link: e.target.value })}
                      placeholder="github.com/username/project"
                      className="w-full px-3.5 py-2 border border-slate-250 rounded-xl outline-none text-xs focus:border-indigo-500 bg-white"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-xs cursor-pointer shadow-sm"
                  >
                    {editingProjectIdx !== null ? "Save Changes" : "Create Project"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelProjectForm}
                    className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-650 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {projects.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No projects added yet. Click Add Project to highlight your work!</p>
              ) : (
                projects.map((proj, idx) => (
                  <div key={idx} className="p-5 border border-slate-100 hover:border-slate-200 rounded-2xl transition-all hover:shadow-sm">
                    <div className="flex justify-between items-start">
                      <h4 className="text-base font-bold text-slate-800">{proj.title}</h4>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleStartEditProject(idx)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Project"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteProject(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{proj.description}</p>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {proj.tech.map((t, i) => (
                        <span key={i} className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-50 text-[11px] font-semibold text-blue-600">
                      <a href={proj.link.startsWith("http") ? proj.link : `https://${proj.link}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {proj.link}
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Skills list & Resume upload */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Card: Account Info */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
              <User className="w-4 h-4 text-blue-600" />
              Account Status & Info
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Role</label>
                <p className="text-sm font-bold text-slate-800 capitalize">{accountProfile?.role || user?.role}</p>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Account Status</label>
                <div>
                  <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                    accountProfile?.account_status === "Active" 
                      ? "bg-green-50 text-green-700 border border-green-150" 
                      : "bg-red-50 text-red-700 border border-red-150"
                  }`}>
                    {accountProfile?.account_status || "Active"}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Last Login Time</label>
                <p className="text-xs text-slate-500 font-semibold">
                  {accountProfile?.last_login_time 
                    ? new Date(accountProfile.last_login_time).toLocaleString() 
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Card: Skills */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
              <Code className="w-4 h-4 text-emerald-600" />
              Technical Skills
            </h3>
            
            <form onSubmit={handleAddSkill} className="flex gap-2 mb-4">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add skill..."
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs focus:bg-white focus:border-blue-500 transition-all"
              />
              <button
                type="submit"
                className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="flex items-center gap-1.5 pl-3 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-150 rounded-xl text-xs font-bold transition-all cursor-default"
                >
                  {skill}
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="text-slate-400 hover:text-red-500 font-bold transition-colors ml-0.5"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Card: Resume Upload */}
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6">
            <h3 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600" />
              Resume Attachment
            </h3>
            
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf,.docx"
              className="hidden"
            />

            {!attachedResume ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200/80 hover:border-blue-550/50 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                  {uploadingResume ? "⏳" : "📄"}
                </div>
                <p className="text-xs font-bold text-slate-700">
                  {uploadingResume ? "Uploading your file..." : "Drag & Drop Resume"}
                </p>
                <p className="text-[10px] text-slate-450 mt-1">PDF or DOCX (max. 5MB)</p>
                <div className="mt-4 inline-block px-3 py-1.5 bg-white border border-slate-200 group-hover:border-blue-500/30 text-xs font-bold text-slate-700 rounded-xl shadow-sm">
                  Select File
                </div>
              </div>
            ) : (
              <div className="p-4 bg-emerald-50/55 border border-emerald-150 rounded-2xl flex items-center justify-between gap-3 animate-fade-in">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="text-2xl flex-shrink-0">📄</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-805 truncate">{attachedResume.name}</p>
                    <p className="text-[9px] text-emerald-650 font-bold mt-0.5">Attached • {attachedResume.size}</p>
                  </div>
                </div>
                <button 
                  onClick={handleRemoveResume}
                  className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-all cursor-pointer flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
