import React, { useState } from "react";
import { CheckCircle2, Circle, Clock, MessageSquare, ExternalLink } from "lucide-react";

const ApplicationsPage = () => {
  const [filter, setFilter] = useState("all");

  const applications = [
    {
      id: 1,
      role: "Associate Software Engineer",
      company: "TechNova Solutions",
      appliedDate: "May 22, 2025",
      type: "Full-Time Drive",
      currentStatus: "test", // 'applied' | 'test' | 'interview' | 'offered' | 'rejected'
      progress: [
        { label: "Applied", date: "May 22, 2025", done: true },
        { label: "Online Coding Test", date: "May 24, 2025", done: true, active: true },
        { label: "Technical Interview", date: "Pending", done: false },
        { label: "Offer Decided", date: "Pending", done: false }
      ]
    },
    {
      id: 2,
      role: "Frontend Developer Intern",
      company: "Acme Corporate Systems",
      appliedDate: "May 19, 2025",
      type: "6-Month Internship",
      currentStatus: "interview",
      progress: [
        { label: "Applied", date: "May 19, 2025", done: true },
        { label: "Coding Assessment", date: "May 21, 25", done: true },
        { label: "Technical Interview", date: "May 28, 2025 • 03:00 PM", done: true, active: true },
        { label: "Offer Decided", date: "Pending", done: false }
      ]
    },
    {
      id: 3,
      role: "Cloud Engineer",
      company: "CloudScale Systems",
      appliedDate: "May 10, 2025",
      type: "Off-Campus Placement",
      currentStatus: "offered",
      progress: [
        { label: "Applied", date: "May 10, 2025", done: true },
        { label: "Skill Assessment", date: "May 12, 2025", done: true },
        { label: "Technical + HR Rounds", date: "May 15, 2025", done: true },
        { label: "Offered 12 LPA 🎉", date: "May 18, 2025", done: true, active: true }
      ]
    }
  ];

  const filteredApps = filter === "all" ? applications : applications.filter(a => a.currentStatus === filter);

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
          Placement Applications
        </h1>
        <p className="text-sm text-slate-500">
          Track the live evaluation progress and interview schedules of your active job applications.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-100 pb-px">
        {[
          { key: "all", label: "All Applications" },
          { key: "test", label: "Assessment Stage" },
          { key: "interview", label: "Interview Round" },
          { key: "offered", label: "Offers Secured" }
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`px-5 py-3 text-sm font-bold transition-all border-b-2 cursor-pointer -mb-px ${
              filter === item.key
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-400 hover:text-slate-700"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Applications List */}
      <div className="space-y-6">
        {filteredApps.map((app) => (
          <div key={app.id} className="bg-white border border-slate-100 p-6 rounded-2xl shadow-sm space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">{app.role}</h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-450 mt-1 font-semibold">
                  <span>{app.company}</span>
                  <span>•</span>
                  <span>Applied on: {app.appliedDate}</span>
                  <span>•</span>
                  <span className="px-2 py-0.5 bg-slate-50 border border-slate-150 rounded">{app.type}</span>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button className="px-3.5 py-1.5 border border-slate-200 hover:border-slate-350 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer bg-white">
                  <MessageSquare className="w-3.5 h-3.5" /> Recruiter Chat
                </button>
                <button className="px-3.5 py-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer">
                  Job Specs <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Stepper progress tracker */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
              {app.progress.map((step, idx) => (
                <div key={idx} className="flex flex-col items-start relative z-10 p-3 bg-slate-50/50 border border-slate-100 rounded-xl">
                  <div className="flex items-center gap-2">
                    {step.done ? (
                      <CheckCircle2 className={`w-5 h-5 ${step.active ? "text-emerald-500" : "text-blue-500"}`} />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300" />
                    )}
                    <span className={`text-xs font-bold ${
                      step.active 
                        ? "text-blue-600" 
                        : step.done 
                          ? "text-slate-850" 
                          : "text-slate-400"
                    }`}>
                      {step.label}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5 font-semibold pl-7">{step.date}</p>
                </div>
              ))}
            </div>

          </div>
        ))}

        {filteredApps.length === 0 && (
          <div className="text-center py-12 text-slate-400 bg-white border border-slate-100 rounded-2xl">
            No active applications in this category.
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplicationsPage;
