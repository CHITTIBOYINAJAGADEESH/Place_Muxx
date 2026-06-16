import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import { toast } from "sonner";
import { 
  TrendingUp, Award, Users, GraduationCap, BarChart2, 
  Target, Briefcase, ChevronRight, Zap 
} from "lucide-react";

const ReportsPage = () => {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get("/college/reports");
        setReports(res.data.data);
      } catch (err) {
        toast.error("Failed to load placement reports");
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 font-medium max-w-7xl mx-auto">
        <span className="inline-block animate-spin mr-2">🌀</span> Loading analytics & reports...
      </div>
    );
  }

  const data = reports || {
    total_students: 0,
    placed_students: 0,
    placement_percentage: 0,
    average_score: 0,
    top_performers: [],
    branch_wise_report: []
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2">
          <BarChart2 className="w-8 h-8 text-indigo-600" />
          Placement & Performance Reports
        </h1>
        <p className="text-sm text-slate-500">
          Real-time analytics covering placement rates, assessment scores, top candidate list, and branch-wise breakdown.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl flex-shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Enrolled</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{data.total_students}</p>
            <p className="text-[9px] text-slate-400 font-bold mt-0.5">Students registered</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl flex-shrink-0">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Placed</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{data.placed_students}</p>
            <p className="text-[9px] text-emerald-600 font-bold mt-0.5">Corporate offers secured</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Placement Rate</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{data.placement_percentage}%</p>
            <p className="text-[9px] text-indigo-600 font-bold mt-0.5">Of students recruited</p>
          </div>
        </div>

        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center text-xl flex-shrink-0">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Avg Assessment Score</p>
            <p className="text-2xl font-black text-slate-800 mt-0.5">{data.average_score}/100</p>
            <p className="text-[9px] text-purple-600 font-bold mt-0.5">AI-proctored verified score</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Branch wise report */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              Branch Wise Placement Report
            </h3>
            
            {data.branch_wise_report.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">No branch data available yet.</p>
            ) : (
              <div className="space-y-6">
                {data.branch_wise_report.map((item) => (
                  <div key={item.branch} className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-slate-800">{item.branch}</span>
                      <span className="text-slate-500">{item.placed} / {item.total} Placed ({item.percentage}%)</span>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Top Performers Leaderboard */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 sm:p-8">
            <h3 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Top Performers Leaderboard
            </h3>

            {data.top_performers.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-6">No assessment scores registered yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {data.top_performers.map((perf, index) => (
                  <div key={perf.id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm ${
                        index === 0 
                          ? "bg-amber-50 text-amber-600 border border-amber-100" 
                          : index === 1 
                          ? "bg-slate-100 text-slate-600 border border-slate-200"
                          : index === 2
                          ? "bg-orange-50 text-orange-600 border border-orange-100"
                          : "bg-slate-50 text-slate-500"
                      }`}>
                        #{index + 1}
                      </div>
                      <div>
                        <p className="text-xs font-extrabold text-slate-805">{perf.full_name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">CGPA: {perf.cgpa.toFixed(2)}</p>
                      </div>
                    </div>
                    <div className="text-right flex items-center gap-1.5">
                      <span className="text-[10px] font-black text-indigo-650 bg-indigo-50 px-2 py-0.5 rounded-md flex items-center gap-0.5 border border-indigo-100">
                        <Zap className="w-3 h-3" /> {perf.avg_score} pts
                      </span>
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
};

export default ReportsPage;
