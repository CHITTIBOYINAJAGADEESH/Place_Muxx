import React, { useEffect, useState, Suspense, lazy } from "react";
import { Clipboard, Award, Shield, Clock, BookOpen, ChevronRight, CheckCircle2, AlertTriangle, Play, Sparkles } from "lucide-react";
import { toast } from "sonner";
import apiClient from "../../api/client";
import { requestFullscreen, exitFullscreen } from "../../utils/fullscreen";
import mediaService from "../../services/mediaService";

const AssessmentWindow = lazy(() => import("../../components/AssessmentWindow/AssessmentWindow"));

const AssessmentsPage = () => {
  const [activeTab, setTab] = useState("available");
  const [completedTests, setCompletedTests] = useState([]);
  const [loadingCompleted, setLoadingCompleted] = useState(false);

  // Proctoring States
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [assessmentData, setAssessmentData] = useState(null);
  const [showExamWindow, setShowExamWindow] = useState(false);
  const [examResult, setExamResult] = useState(null);
  const [mediaStream, setMediaStream] = useState(null);
  const [selectedReviewTest, setSelectedReviewTest] = useState(null);

  const [availableTests, setAvailableTests] = useState([
    {
      title: "React.js Developer Assessment",
      duration: "5 Mins",
      questions: 5,
      level: "Intermediate",
      tags: ["React", "HMR", "Vite", "Redux Toolkit"],
      bgColor: "border-blue-100 bg-blue-50/10",
      accentBg: "bg-blue-50 text-blue-600"
    },
    {
      title: "Data Structures & Algorithms Challenge",
      duration: "5 Mins",
      questions: 5,
      level: "Advanced",
      tags: ["Arrays", "Trees", "Sorting", "Complexity"],
      bgColor: "border-purple-100 bg-purple-50/10",
      accentBg: "bg-purple-50 text-purple-600"
    }
  ]);

  const upcomingDrives = [
    {
      title: "TechNova Proctored Campus Drive",
      date: "June 12, 2026",
      time: "10:00 AM - 01:00 PM",
      status: "Eligible (Registered)",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200"
    },
    {
      title: "Acme Corp Frontend Hiring Test",
      date: "June 18, 2026",
      time: "02:00 PM - 03:30 PM",
      status: "Verification Pending",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200"
    }
  ];

  // Dynamically load student profile on mount and generate 3 custom skill assessments
  useEffect(() => {
    const generateCustomAssessments = async () => {
      try {
        const res = await apiClient.get("/student/dashboard");
        const profile = res.data.data.user.profile;
        const skills = profile?.skills || [];
        
        const list = [
          {
            title: "React.js Developer Assessment",
            duration: "5 Mins",
            questions: 5,
            level: "Intermediate",
            tags: ["React", "Components", "Hooks"],
            bgColor: "border-blue-100 bg-blue-50/10",
            accentBg: "bg-blue-50 text-blue-600"
          },
          {
            title: "Data Structures & Algorithms Challenge",
            duration: "5 Mins",
            questions: 5,
            level: "Advanced",
            tags: ["Arrays", "Trees", "Big O"],
            bgColor: "border-purple-100 bg-purple-50/10",
            accentBg: "bg-purple-50 text-purple-600"
          }
        ];

        // Generate exactly 3 assessments tailored to student skills
        const mockSkillSets = skills.length > 0 ? skills : ["NodeJS", "TypeScript", "System Design"];
        mockSkillSets.forEach((skill, idx) => {
          if (idx < 3) {
            const qCount = idx % 2 === 0 ? 10 : 5;
            list.push({
              title: `${skill} Skill Certification`,
              duration: `${qCount} Mins`,
              questions: qCount,
              level: idx % 2 === 0 ? "Advanced" : "Intermediate",
              tags: [skill, "Skill Check", "Verification"],
              bgColor: idx % 2 === 0 ? "border-indigo-100 bg-indigo-50/10" : "border-emerald-100 bg-emerald-50/10",
              accentBg: idx % 2 === 0 ? "bg-indigo-50 text-indigo-700" : "bg-emerald-50 text-emerald-700"
            });
          }
        });

        // Fallback checks to ensure we have generated enough assessments
        while (list.length < 5) {
          const fallbackSkills = ["Web Security", "Rest APIs", "Database Admin"];
          const selectedSkill = fallbackSkills[list.length % fallbackSkills.length];
          list.push({
            title: `${selectedSkill} Skill Certification`,
            duration: "5 Mins",
            questions: 5,
            level: "Intermediate",
            tags: [selectedSkill, "Security Check"],
            bgColor: "border-slate-150 bg-slate-50/10",
            accentBg: "bg-slate-50 text-slate-700"
          });
        }
        setAvailableTests(list);
      } catch (e) {
        // Suppress warning log in production
      }
    };
    generateCustomAssessments();
  }, []);

  const fetchCompleted = async () => {
    setLoadingCompleted(true);
    try {
      const res = await apiClient.get("/student/dashboard");
      const list = res.data.data.recent_assessments || [];
      const formatted = list.map(item => ({
        title: item.assessment?.title || "Technical Skill Assessment",
        score: `${item.score?.raw_score || 0}%`,
        date: item.ended_at ? new Date(item.ended_at).toLocaleDateString() : "N/A",
        status: (item.score?.raw_score || 0) >= 60 ? "Passed" : "Failed",
        tags: ["Core Skill", "Verified"],
        badgeColor: (item.score?.raw_score || 0) >= 60 ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200",
        responses: item.responses || []
      }));
      setCompletedTests(formatted);
    } catch (err) {
      // Suppress warning log in production
    } finally {
      setLoadingCompleted(false);
    }
  };

  useEffect(() => {
    if (activeTab === "completed") {
      fetchCompleted();
    }
  }, [activeTab]);

  const handleStartTest = async (title) => {
    try {
      toast.info("Configuring secure proctored container. Requesting media permissions...");
      
      // 1. Enter fullscreen mode (directly tied to the user action)
      await requestFullscreen();
      
      // 2. Request permissions upfront via mediaService singleton
      const stream = await mediaService.getStream();
      setMediaStream(stream);

      // 3. Generate the test session in backend
      const res = await apiClient.post("/assessment/generate", {
        title: title,
        questionsCount: title.includes("10") ? 10 : 5
      });

      const { sessionId, assessment } = res.data.data;
      setActiveSessionId(sessionId);
      setAssessmentData(assessment);
      setShowExamWindow(true);
      toast.success("Identity verified. System locked.");
    } catch (err) {
      // Release fullscreen on failure
      await exitFullscreen();
      toast.error(err.message || "Could not access hardware camera/microphone. Please check permissions.");
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto pb-12 animate-fade-in">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1.5">
            Assessments & Certifications
          </h1>
          <p className="text-sm text-slate-500">
            Showcase your skills through secure, AI-monitored credentials.
          </p>
        </div>
        
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-150 p-2.5 rounded-2xl">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
            🛡️
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Security State</p>
            <p className="text-xs font-bold text-slate-700">AI Proctor Compliance active</p>
          </div>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="border-b border-slate-100 flex gap-2">
        {["available", "completed", "upcoming"].map((tab) => (
          <button
            key={tab}
            onClick={() => setTab(tab)}
            className={`pb-3 px-4 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
              activeTab === tab
                ? "text-blue-600 border-blue-600"
                : "text-slate-400 border-transparent hover:text-slate-600"
            }`}
          >
            {tab === "available" ? "Available Tests" : tab === "completed" ? "Certificates & Scores" : "Upcoming Drives"}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {activeTab === "available" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableTests.map((test, i) => (
            <div
              key={i}
              className={`border rounded-2xl p-6 flex flex-col justify-between hover:shadow-md transition-all ${test.bgColor}`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${test.accentBg}`}>
                    {test.level}
                  </span>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {test.duration}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-slate-800 leading-snug mb-3">
                  {test.title}
                </h3>

                <div className="flex flex-wrap gap-1.5 mb-6">
                  {test.tags.map(tag => (
                    <span key={tag} className="text-[10px] font-bold px-2 py-0.5 bg-white border border-slate-100 text-slate-500 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleStartTest(test.title)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Start Assessment
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === "completed" && (
        <div className="bg-white border border-slate-100 rounded-2xl p-6 sm:p-8">
          <h3 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Verified Scores & Certifications
          </h3>

          {loadingCompleted ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : completedTests.length === 0 ? (
            <div className="text-center py-12 text-slate-450">
              <p className="text-xs">No completed assessments found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedTests.map((test, i) => (
                <div
                  key={i}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-100 hover:border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-all gap-4"
                >
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-800">{test.title}</h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 font-semibold">
                      <span>Taken on: {test.date}</span>
                      <span>•</span>
                      <div className="flex gap-1.5">
                        {test.tags.map(t => (
                          <span key={t} className="text-[10px] px-1.5 bg-white border border-slate-100 text-slate-500 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-black text-slate-800 leading-none">{test.score}</p>
                      <p className="text-[9px] font-bold text-slate-455 uppercase tracking-wider mt-0.5">Score Achieved</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${test.badgeColor}`}>
                      {test.status}
                    </span>
                    <button
                      onClick={() => setSelectedReviewTest(test)}
                      className="text-[10px] font-extrabold px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm cursor-pointer transition-all"
                    >
                      View Review
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "upcoming" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingDrives.map((drive) => (
            <div key={drive.title} className="bg-white border border-slate-150 p-6 rounded-2xl flex flex-col justify-between hover:shadow-sm">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${drive.badgeColor}`}>
                    {drive.status}
                  </span>
                  <span className="text-xs font-bold text-slate-450">Proctored Exam</span>
                </div>
                
                <h3 className="text-base font-bold text-slate-800 leading-snug mb-4">
                  {drive.title}
                </h3>

                <div className="space-y-2 text-xs font-semibold text-slate-500 mb-6">
                  <div className="flex items-center gap-2">
                    <span>📅</span> Date: {drive.date}
                  </div>
                  <div className="flex items-center gap-2">
                    <span>⏰</span> Time: {drive.time}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button className="flex-1 py-2 px-3 border border-slate-200 hover:border-slate-300 font-bold rounded-xl text-xs text-slate-700 hover:bg-slate-50 cursor-pointer">
                  System Check
                </button>
                <button className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 font-bold rounded-xl text-xs text-white shadow-md shadow-blue-500/10 cursor-pointer">
                  Join Room
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Answer Key / Detailed Score Review Modal */}
      {selectedReviewTest && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-slate-150 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-scale-up">
            <header className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="text-lg font-black text-slate-800">{selectedReviewTest.title}</h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  Taken on: {selectedReviewTest.date} • Score: {selectedReviewTest.score} ({selectedReviewTest.status})
                </p>
              </div>
              <button 
                onClick={() => setSelectedReviewTest(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold flex items-center justify-center transition-all cursor-pointer text-xs"
              >
                ✕
              </button>
            </header>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/30">
              {(!selectedReviewTest.responses || selectedReviewTest.responses.length === 0) ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-xs font-bold">No detailed question responses stored for this assessment.</p>
                </div>
              ) : (
                selectedReviewTest.responses.map((resp, idx) => {
                  const q = resp.question;
                  const isUserCorrect = resp.is_correct;
                  return (
                    <div key={idx} className="p-5 border border-slate-100 rounded-2xl bg-white space-y-4 shadow-sm">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded">
                          Question {idx + 1}
                        </span>
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isUserCorrect 
                            ? "bg-green-50 text-green-700 border-green-200" 
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}>
                          {isUserCorrect ? "✓ Correct" : "✗ Incorrect"}
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-bold text-slate-800 leading-relaxed">
                        {q?.text || "Question Text Unavailable"}
                      </h4>

                      {/* Options */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {q?.options?.map((option) => {
                          const isUserAnswer = resp.answer === option;
                          const isCorrectAnswer = q.correct_answer === option;
                          
                          let optBg = "bg-slate-50 border-slate-200 text-slate-700";
                          if (isUserAnswer) {
                            optBg = isUserCorrect 
                              ? "bg-green-50 border-green-300 text-green-800" 
                              : "bg-red-50 border-red-300 text-red-800";
                          } else if (isCorrectAnswer) {
                            optBg = "bg-green-50 border-green-300 text-green-800";
                          }

                          return (
                            <div 
                              key={option}
                              className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${optBg}`}
                            >
                              <span>{option}</span>
                              <div className="flex items-center gap-1.5">
                                {isUserAnswer && (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-white/80 rounded border">
                                    Your Choice
                                  </span>
                                )}
                                {isCorrectAnswer && (
                                  <span className="text-[9px] font-black uppercase px-2 py-0.5 bg-green-600 text-white rounded">
                                    Correct Solution
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <footer className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button 
                onClick={() => setSelectedReviewTest(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Close Review
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Proctoring Assessment Modal */}
      {showExamWindow && assessmentData && (
        <Suspense fallback={
          <div className="fixed inset-0 bg-slate-950 text-slate-100 z-50 flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-sm font-semibold text-slate-400">Loading secure proctoring environment...</p>
            </div>
          </div>
        }>
          <AssessmentWindow
            sessionId={activeSessionId}
            assessment={assessmentData}
            mediaStream={mediaStream}
            onClose={() => {
              setShowExamWindow(false);
              setActiveSessionId(null);
              setAssessmentData(null);
              mediaService.stopStream();
              setMediaStream(null);
              exitFullscreen();
            }}
            onSubmitSuccess={(result) => {
              setExamResult(result);
              setShowExamWindow(false);
              setActiveSessionId(null);
              setAssessmentData(null);
              mediaService.stopStream();
              setMediaStream(null);
              fetchCompleted();
              setTab("completed");
              exitFullscreen();
            }}
          />
        </Suspense>
      )}
    </div>
  );
};

export default AssessmentsPage;
