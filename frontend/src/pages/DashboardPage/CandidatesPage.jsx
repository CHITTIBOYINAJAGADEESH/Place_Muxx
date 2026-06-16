import React, { useState, useEffect } from "react";
import apiClient from "../../api/client";
import { toast } from "sonner";
import { 
  Users, Search, ShieldAlert, Award, FileText, MapPin, 
  GraduationCap, Calendar, Clock, X, CheckCircle, AlertTriangle 
} from "lucide-react";

const CandidatesPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  // Filter States
  const [skills, setSkills] = useState("");
  const [minScore, setMinScore] = useState("");
  const [college, setCollege] = useState("");
  const [location, setLocation] = useState("");

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const params = {};
      if (skills) params.skills = skills;
      if (minScore) params.minScore = minScore;
      if (college) params.college = college;
      if (location) params.location = location;

      const res = await apiClient.get("/company/candidates", { params });
      setCandidates(res.data.data.candidates || []);
    } catch (err) {
      toast.error("Failed to load candidates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCandidates();
  };

  const handleReset = () => {
    setSkills("");
    setMinScore("");
    setCollege("");
    setLocation("");
    // Fetch immediately after resetting states
    apiClient.get("/company/candidates").then(res => {
      setCandidates(res.data.data.candidates || []);
    });
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5 flex items-center gap-2">
          <Users className="w-8 h-8 text-blue-600" />
          Verify & Search Candidates
        </h1>
        <p className="text-sm text-slate-500">
          Search candidates with verified skills passport, AI-proctored integrity status, and assessment metrics.
        </p>
      </div>

      {/* Filter Form */}
      <form onSubmit={handleSearchSubmit} className="bg-white border border-slate-100 rounded-2xl shadow-sm p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Required Skills</label>
            <input
              type="text"
              placeholder="e.g. React, JavaScript"
              value={skills}
              onChange={(e) => setSkills(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Min Assessment Score</label>
            <input
              type="number"
              placeholder="e.g. 75"
              value={minScore}
              onChange={(e) => setMinScore(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">College/Institution</label>
            <input
              type="text"
              placeholder="e.g. Stanford"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 block mb-1">Candidate Location</label>
            <input
              type="text"
              placeholder="e.g. Bengaluru"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl outline-none text-xs focus:border-blue-500 bg-slate-50/50"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 border border-slate-200 hover:border-slate-350 text-slate-650 font-bold rounded-xl text-xs cursor-pointer transition-all"
          >
            Reset Filters
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer transition-all"
          >
            Search Candidates
          </button>
        </div>
      </form>

      {/* Candidates List */}
      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 font-medium">
            <span className="inline-block animate-spin mr-2">🌀</span> Loading verified candidates...
          </div>
        ) : candidates.length === 0 ? (
          <div className="p-12 text-center text-slate-400 font-medium">
            No candidates matched your search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-slate-450 text-[10px] font-black uppercase tracking-wider">
                  <th className="px-6 py-4">Candidate Details</th>
                  <th className="px-6 py-4">College & Location</th>
                  <th className="px-6 py-4">Skills Passport</th>
                  <th className="px-6 py-4">Verified Score</th>
                  <th className="px-6 py-4">Integrity Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {candidates.map((cand) => {
                  const scoreColor = cand.max_score >= 80 
                    ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                    : cand.max_score >= 50 
                    ? "bg-blue-50 text-blue-700 border-blue-100"
                    : "bg-slate-100 text-slate-500";

                  const integrityColor = cand.integrity_report === "EXCELLENT"
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    : cand.integrity_report === "SUSPICIOUS"
                    ? "bg-amber-50 text-amber-700 border border-amber-100"
                    : "bg-red-50 text-red-700 border border-red-100";

                  return (
                    <tr key={cand.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-extrabold text-sm border border-blue-100/50">
                            {cand.full_name[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-extrabold text-slate-800">{cand.full_name}</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5">{cand.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-bold text-slate-800 flex items-center gap-1">
                            <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> {cand.college}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-350" /> {cand.location}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                          {cand.skills.slice(0, 3).map((sk) => (
                            <span key={sk} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[9px] font-bold">
                              {sk}
                            </span>
                          ))}
                          {cand.skills.length > 3 && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded-md text-[9px] font-bold">
                              +{cand.skills.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${scoreColor}`}>
                          {cand.max_score > 0 ? `${cand.max_score} pts` : "No Test Taken"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${integrityColor}`}>
                          {cand.integrity_report}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedCandidate(cand)}
                          className="px-3 py-1.5 bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-blue-600 rounded-lg border border-slate-150 hover:border-blue-100 cursor-pointer font-bold transition-all text-[11px]"
                        >
                          View Passport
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

      {/* Candidate Passport Modal */}
      {selectedCandidate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden border border-slate-100 animate-scale-up">
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                Verified Candidate Passport
              </h3>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-1.5 hover:bg-slate-200 text-slate-400 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {/* Header profile details */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="w-14 h-14 rounded-xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-lg shadow-md">
                  {selectedCandidate.full_name[0].toUpperCase()}
                </div>
                <div className="text-center sm:text-left">
                  <h4 className="text-base font-extrabold text-slate-800">{selectedCandidate.full_name}</h4>
                  <p className="text-xs text-slate-450 mt-0.5">{selectedCandidate.email} • {selectedCandidate.phone || "No phone added"}</p>
                </div>
              </div>

              {/* Grid sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Academics & Skills */}
                <div className="space-y-4">
                  <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Academic Merit & Skills</h5>
                  <div className="border border-slate-150 rounded-2xl p-4 bg-white space-y-3">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Undergrad CGPA</p>
                      <p className="text-sm font-extrabold text-slate-800">{selectedCandidate.cgpa > 0 ? selectedCandidate.cgpa.toFixed(2) : "N/A"}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold">Educational Institution</p>
                      <p className="text-sm font-extrabold text-slate-850">{selectedCandidate.college}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold mb-1.5">Skills Passport</p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCandidate.skills.map((s) => (
                          <span key={s} className="px-2.5 py-0.5 bg-blue-50 text-blue-650 rounded-md text-[10px] font-bold border border-blue-100/30">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Integrity & Proctoring */}
                <div className="space-y-4">
                  <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">AI Proctoring Integrity Report</h5>
                  <div className="border border-slate-150 rounded-2xl p-4 bg-white space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold">Verification Level</p>
                        <p className="text-sm font-extrabold text-slate-800">Biometric & Camera Logs</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${
                        selectedCandidate.integrity_report === "EXCELLENT"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : selectedCandidate.integrity_report === "SUSPICIOUS"
                          ? "bg-amber-50 text-amber-700 border-amber-100"
                          : "bg-red-50 text-red-700 border-red-100"
                      }`}>
                        {selectedCandidate.integrity_report}
                      </span>
                    </div>

                    <div className="space-y-1 bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] text-slate-400 font-semibold">AI Webcam Violations</p>
                        <p className="text-xs text-slate-700 mt-0.5 font-bold">
                          {selectedCandidate.proctoring_warnings} Warnings flagged
                        </p>
                      </div>
                      {selectedCandidate.proctoring_warnings > 2 ? (
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-emerald-500" />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Assessment details list */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Assessment Scores Summary</h5>
                <div className="border border-slate-150 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {selectedCandidate.assessment_sessions.length === 0 ? (
                    <div className="p-4 text-center text-xs italic text-slate-400">No assessments taken yet.</div>
                  ) : (
                    selectedCandidate.assessment_sessions.map((sess, idx) => (
                      <div key={idx} className="p-4 flex items-center justify-between text-xs bg-white">
                        <div>
                          <p className="font-extrabold text-slate-800">{sess.title}</p>
                          <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Completed on: {new Date(sess.date).toLocaleDateString()}</p>
                        </div>
                        <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold rounded-lg">
                          Score: {sess.score} / 100
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedCandidate(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs cursor-pointer transition-all"
              >
                Close Passport
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidatesPage;
