import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import apiClient from "../../api/client";
import { AlertTriangle, Camera, Mic, ShieldAlert, CheckCircle2 } from "lucide-react";
import tfService from "../../services/tfService";
import mediaService from "../../services/mediaService";
import useEventCleanup from "../../hooks/useEventCleanup";
import logger from "../../utils/logger";

const AssessmentWindow = ({ sessionId, assessment, mediaStream, onClose, onSubmitSuccess }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(assessment.duration * 60);
  const [warnings, setWarnings] = useState(0);
  const [proctorAlerts, setProctorAlerts] = useState([
    { timestamp: new Date().toLocaleTimeString(), alert: "Secure proctoring container initialized", severity: "INFO" }
  ]);

  const hasSubmittedRef = useRef(false);
  const videoElementRef = useRef(null);
  const isClosingRef = useRef(false);

  useEffect(() => {
    return () => {
      isClosingRef.current = true;
    };
  }, []);

  // States to hold the DOM element and MediaStream for race-condition free mounting
  const [videoElement, setVideoElement] = useState(null);
  const [stream, setStream] = useState(null);
  const [isOpenCvActive, setIsOpenCvActive] = useState(false);

  // TensorFlow.js states
  const [model, setModel] = useState(null);
  const [modelLoading, setModelLoading] = useState(false);

  // Keep state updated in Refs to prevent stale closure bugs in callbacks
  const answersRef = useRef(answers);
  const warningsRef = useRef(warnings);
  const proctorAlertsRef = useRef(proctorAlerts);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    warningsRef.current = warnings;
  }, [warnings]);

  useEffect(() => {
    proctorAlertsRef.current = proctorAlerts;
  }, [proctorAlerts]);

  const addProctorAlert = useCallback((alertText, severity = "HIGH") => {
    const newAlert = { timestamp: new Date().toLocaleTimeString(), alert: alertText, severity };
    setProctorAlerts(prev => [newAlert, ...prev.slice(0, 15)]);
  }, []);

  const triggerProctorWarning = useCallback((type, severity = "HIGH") => {
    setWarnings(w => {
      const newW = w + 1;
      addProctorAlert(type, severity);
      toast.error(`Proctor Alert: ${type}! (${newW}/3)`);
      return newW;
    });
  }, [addProctorAlert]);

  const handleSubmit = useCallback(async (isAutoSubmit = false) => {
    if (hasSubmittedRef.current) return;
    hasSubmittedRef.current = true;
    isClosingRef.current = true;

    // Format answers for backend
    const formattedAnswers = Object.entries(answersRef.current).map(([qId, val]) => ({
      questionId: qId,
      answer: val
    }));

    const proctoringMetadata = {
      warningsCount: warningsRef.current,
      autoSubmitted: isAutoSubmit,
      noiseViolations: proctorAlertsRef.current.filter(a => a.alert.toLowerCase().includes("voice")).length,
      tabSwitchViolations: proctorAlertsRef.current.filter(a => a.alert.toLowerCase().includes("tab")).length,
      fullscreenViolations: proctorAlertsRef.current.filter(a => a.alert.toLowerCase().includes("fullscreen")).length,
      alerts: proctorAlertsRef.current
    };

    try {
      const res = await apiClient.post("/assessment/submit", {
        sessionId,
        answers: formattedAnswers,
        violations: proctoringMetadata
      });
      toast.success("Assessment submitted successfully!");
      onSubmitSuccess(res.data.data);
    } catch (err) {
      toast.error("Failed to submit assessment answers. Check network connection.");
    }
  }, [sessionId, onSubmitSuccess]);

  // Setup Event Listeners using custom cleanup hook to prevent double bindings
  const handleVisibility = useCallback(() => {
    if (document.hidden) {
      triggerProctorWarning("Browser tab switching detected", "HIGH");
    }
  }, [triggerProctorWarning]);

  const handleFullscreenChange = useCallback(() => {
    const isFullscreen = 
      document.fullscreenElement || 
      document.webkitFullscreenElement || 
      document.mozFullScreenElement || 
      document.msFullscreenElement;

    if (!isFullscreen && !isClosingRef.current && !hasSubmittedRef.current) {
      triggerProctorWarning("Attempted to exit fullscreen mode", "HIGH");
    }
  }, [triggerProctorWarning]);

  const handleBeforeUnload = useCallback((e) => {
    e.preventDefault();
    e.returnValue = "Your progress will be submitted.";
    return e.returnValue;
  }, []);

  const handleKeyDown = useCallback((e) => {
    const blockedKeys = [
      "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12",
      "Meta", "ContextMenu", "Escape", "PrintScreen"
    ];
    
    const isCtrlCombo = e.ctrlKey || e.metaKey;
    const isAltCombo = e.altKey;
    
    if (e.key === "PrintScreen") {
      e.preventDefault();
      try {
        navigator.clipboard.writeText("PlaceMux Proctoring: Screen capture is forbidden.").catch(() => {});
      } catch (err) {}
      triggerProctorWarning("Screenshot attempt detected (PrintScreen)", "CRITICAL");
      return;
    }

    if (
      blockedKeys.includes(e.key) ||
      isCtrlCombo ||
      isAltCombo ||
      e.key === "Tab"
    ) {
      e.preventDefault();
      triggerProctorWarning(`Forbidden key combination blocked: ${e.key}`, "HIGH");
    }
  }, [triggerProctorWarning]);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    triggerProctorWarning("Right-click context menu blocked", "HIGH");
  }, [triggerProctorWarning]);

  const handleCopyPaste = useCallback((e) => {
    e.preventDefault();
    triggerProctorWarning("Clipboard operations (copy, cut, paste) are blocked", "HIGH");
  }, [triggerProctorWarning]);

  const handleBlur = useCallback(() => {
    if (!isClosingRef.current && !hasSubmittedRef.current) {
      triggerProctorWarning("Window focus lost (possible screenshot tool, overlay, or app switch)", "HIGH");
    }
  }, [triggerProctorWarning]);

  const handleSelectStart = useCallback((e) => {
    e.preventDefault();
  }, []);

  const handleDragStart = useCallback((e) => {
    e.preventDefault();
  }, []);

  useEffect(() => {
    const checkFullscreen = setTimeout(() => {
      const isFullscreen = 
        document.fullscreenElement || 
        document.webkitFullscreenElement || 
        document.mozFullScreenElement || 
        document.msFullscreenElement;
      if (!isFullscreen && !isClosingRef.current) {
        triggerProctorWarning("Assessment must be taken in fullscreen mode. Please enter fullscreen.", "HIGH");
      }
    }, 1200);
    return () => clearTimeout(checkFullscreen);
  }, [triggerProctorWarning]);

  const listeners = useMemo(() => [
    { target: document, event: "visibilitychange", handler: handleVisibility },
    { target: document, event: "fullscreenchange", handler: handleFullscreenChange },
    { target: document, event: "webkitfullscreenchange", handler: handleFullscreenChange },
    { target: document, event: "mozfullscreenchange", handler: handleFullscreenChange },
    { target: document, event: "MSFullscreenChange", handler: handleFullscreenChange },
    { target: window, event: "beforeunload", handler: handleBeforeUnload },
    { target: window, event: "keydown", handler: handleKeyDown },
    { target: document, event: "contextmenu", handler: handleContextMenu },
    { target: document, event: "copy", handler: handleCopyPaste },
    { target: document, event: "cut", handler: handleCopyPaste },
    { target: document, event: "paste", handler: handleCopyPaste },
    { target: window, event: "blur", handler: handleBlur },
    { target: document, event: "selectstart", handler: handleSelectStart },
    { target: document, event: "dragstart", handler: handleDragStart }
  ], [
    handleVisibility, handleFullscreenChange, handleBeforeUnload, handleKeyDown,
    handleContextMenu, handleCopyPaste, handleBlur, handleSelectStart, handleDragStart
  ]);

  useEventCleanup(listeners);

  // 1. Setup Camera and Microphone using mediaService singleton
  useEffect(() => {
    let active = true;
    const initMedia = async () => {
      try {
        const activeStr = await mediaService.getStream();
        if (active) {
          setStream(activeStr);
        }
      } catch (err) {
        toast.error("Camera and Microphone permissions are required to take this proctored exam.");
        onClose();
      }
    };

    initMedia();

    return () => {
      active = false;
    };
  }, [onClose]);

  // Setup Decibel Monitoring loop (only active while stream is loaded)
  useEffect(() => {
    if (!stream) return;

    let audioContext = null;
    let analyser = null;
    let interval = null;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioContext = new AudioContextClass();
        const source = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let noiseStrikeCount = 0;

        const checkNoise = () => {
          if (!analyser) return;
          analyser.getByteFrequencyData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;

          // Time-domain RMS decibel/amplitude level calculation
          const timeData = new Uint8Array(analyser.fftSize);
          analyser.getByteTimeDomainData(timeData);
          let sumSquares = 0;
          for (let i = 0; i < timeData.length; i++) {
            const norm = (timeData[i] - 128) / 128;
            sumSquares += norm * norm;
          }
          const rms = Math.sqrt(sumSquares / timeData.length);

          // Trigger warning if average frequency energy > 15 OR RMS amplitude > 0.06 (speaking volume)
          if (avg > 15 || rms > 0.06) {
            noiseStrikeCount++;
            if (noiseStrikeCount >= 3) {
              triggerProctorWarning("Unusual background voice or noise activity through microphone", "MEDIUM");
              noiseStrikeCount = 0;
            }
          } else {
            noiseStrikeCount = Math.max(0, noiseStrikeCount - 1);
          }
        };

        interval = setInterval(checkNoise, 800);
      }
    } catch (audioErr) {
      logger.warn("Microphone analyser setup failed:", audioErr);
    }

    return () => {
      if (audioContext) {
        try { audioContext.close(); } catch(e) {}
      }
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [stream, triggerProctorWarning]);

  // 2. Bind stream to video element when they load
  useEffect(() => {
    if (videoElement && stream) {
      videoElement.srcObject = stream;
      videoElement.play().catch(e => logger.warn("Video element play failed:", e));
    }
  }, [stream, videoElement]);

  // 3. Load TensorFlow.js COCO-SSD singleton
  useEffect(() => {
    let active = true;
    const loadAI = async () => {
      try {
        setModelLoading(true);
        const loadedModel = await tfService.loadModel();
        if (active) {
          setModel(loadedModel);
          setModelLoading(false);
          addProctorAlert("AI & Computer Vision models loaded successfully", "INFO");
        }
      } catch (err) {
        logger.error("Failed to load proctoring dependencies:", err);
        if (active) {
          setModelLoading(false);
        }
      }
    };
    loadAI();
    return () => {
      active = false;
    };
  }, [addProctorAlert]);

  // 4. OpenCV.js Continuous Camera Frame Capture Loop
  useEffect(() => {
    if (!videoElement) return;

    let cap = null;
    let src = null;
    let animationFrameId = null;
    let checkInterval = null;

    const startOpenCvLoop = () => {
      if (tfService.isCvReady() && videoElement) {
        try {
          cap = new window.cv.VideoCapture(videoElement);
          const width = videoElement.videoWidth || 320;
          const height = videoElement.videoHeight || 240;
          src = new window.cv.Mat(height, width, window.cv.CV_8UC4);

          const canvas = document.getElementById("opencv_canvas");
          if (canvas) {
            canvas.width = width;
            canvas.height = height;
          }

          setIsOpenCvActive(true);

          const grabFrame = () => {
            if (!videoElement || videoElement.paused || videoElement.ended) return;
            try {
              cap.read(src);
              window.cv.imshow("opencv_canvas", src);
            } catch (err) {
              // Ignore occasional frame read exceptions during setup
            }
            animationFrameId = requestAnimationFrame(grabFrame);
          };

          animationFrameId = requestAnimationFrame(grabFrame);
        } catch (cvErr) {
          logger.warn("VideoCapture setup error:", cvErr);
        }
      }
    };

    if (tfService.isCvReady()) {
      startOpenCvLoop();
    } else {
      checkInterval = setInterval(() => {
        if (tfService.isCvReady()) {
          clearInterval(checkInterval);
          startOpenCvLoop();
        }
      }, 1000);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (src) {
        try { src.delete(); } catch (e) {}
      }
      setIsOpenCvActive(false);
    };
  }, [videoElement]);

  // 5. TensorFlow.js AI Proctoring checks
  useEffect(() => {
    if (!model || !videoElement) return;

    let strikeCounter = { personAbsent: 0, multiPerson: 0, cellPhone: 0 };
    let detectionInterval = null;

    const startDetection = () => {
      detectionInterval = setInterval(async () => {
        const detectElement = document.getElementById("opencv_canvas") || videoElement;
        if (detectElement && (detectElement.readyState === 4 || detectElement.getContext)) {
          try {
            const predictions = await tfService.detect(detectElement);
            const persons = predictions.filter(p => p.class === "person");
            const cellPhones = predictions.filter(p => p.class === "cell phone");

            if (persons.length === 0) {
              strikeCounter.personAbsent++;
              if (strikeCounter.personAbsent >= 2) {
                triggerProctorWarning("Absence of candidate from webcam", "HIGH");
                strikeCounter.personAbsent = 0;
              }
            } else {
              strikeCounter.personAbsent = 0;
            }

            if (persons.length > 1) {
              strikeCounter.multiPerson++;
              if (strikeCounter.multiPerson >= 2) {
                triggerProctorWarning("Multiple faces/persons detected in front of camera", "HIGH");
                strikeCounter.multiPerson = 0;
              }
            } else {
              strikeCounter.multiPerson = 0;
            }

            if (cellPhones.length > 0) {
              strikeCounter.cellPhone++;
              if (strikeCounter.cellPhone >= 1) {
                triggerProctorWarning("Mobile phone detection", "CRITICAL");
                strikeCounter.cellPhone = 0;
              }
            } else {
              strikeCounter.cellPhone = 0;
            }
          } catch (e) {
            logger.warn("AI object detection frame warning:", e);
          }
        }
      }, 2500);
    };

    startDetection();

    return () => {
      if (detectionInterval) clearInterval(detectionInterval);
    };
  }, [model, videoElement, triggerProctorWarning]);

  // 6. Auto-Submit if warnings reach 3
  useEffect(() => {
    if (warnings >= 3 && !hasSubmittedRef.current) {
      addProctorAlert("Critical: 3 proctoring alerts reached. Terminating assessment.", "CRITICAL");
      toast.error("Assessment terminated: 3 violations recorded. Submitting answers...");
      const timer = setTimeout(() => {
        handleSubmit(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [warnings, handleSubmit, addProctorAlert]);

  // 7. Timer Countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer);
          addProctorAlert("Timer expired. Auto-submitting answers.", "HIGH");
          handleSubmit(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [handleSubmit, addProctorAlert]);

  const selectOption = useCallback((qId, option) => {
    setAnswers(prev => ({ ...prev, [qId]: option }));
  }, []);

  const formatTime = useCallback((seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }, []);

  const currentQuestion = assessment.questions[currentIdx];

  const handleNext = useCallback(() => {
    setCurrentIdx(prev => Math.min(assessment.questions.length - 1, prev + 1));
  }, [assessment.questions.length]);

  const handlePrev = useCallback(() => {
    setCurrentIdx(prev => Math.max(0, prev - 1));
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-950 text-slate-100 z-50 flex flex-col font-sans select-none animate-fade-in">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <span className="bg-red-500/20 text-red-400 border border-red-550/30 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 animate-pulse">
            <ShieldAlert className="w-3.5 h-3.5" /> Secure AI Proctoring Enabled
          </span>
          <h2 className="text-sm font-bold text-slate-200">{assessment.title}</h2>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Time Remaining</span>
            <span className="text-lg font-black text-blue-400">{formatTime(timeLeft)}</span>
          </div>

          <div className="bg-slate-950/50 border border-slate-800 px-4 py-1.5 rounded-xl text-center">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Warnings</span>
            <span className={`text-base font-black ${warnings > 0 ? "text-red-500" : "text-green-500"}`}>
              {warnings} / 3
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Bar: Webcam Feed, Proctor status, Diagnostics */}
        <section className="lg:col-span-4 border-r border-slate-900 bg-slate-900/40 p-5 flex flex-col gap-4 overflow-y-auto">
          {/* Webcam Box */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 aspect-video border border-slate-800 shadow-inner group">
            <video
              ref={setVideoElement}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover transform -scale-x-100 ${isOpenCvActive ? "hidden" : "block"}`}
            />
            <canvas
              id="opencv_canvas"
              className={`w-full h-full object-cover transform -scale-x-100 ${isOpenCvActive ? "block" : "hidden"}`}
            />
            <div className="absolute top-2 left-2 bg-slate-950/80 backdrop-blur-sm text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 text-green-400">
              <Camera className="w-3 h-3" /> {isOpenCvActive ? "OpenCV.js CV Active" : "Webcam Feed"}
            </div>
          </div>

          {/* AI Incident Live Alert Feed */}
          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col h-60 shadow-inner">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-900 pb-2">
              <ShieldAlert className="w-4 h-4 text-red-500" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Proctoring Incidents</span>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {proctorAlerts.map((alertItem, i) => (
                <div key={i} className="p-2 border border-slate-900 rounded-lg bg-slate-900/40 text-[10px] space-y-1 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className={`px-1.5 py-0.2 rounded font-black text-[7.5px] tracking-wide ${
                      alertItem.severity === "CRITICAL" ? "bg-red-950 text-red-400 border border-red-900" :
                      alertItem.severity === "HIGH" ? "bg-amber-950 text-amber-455 border border-amber-900" :
                      alertItem.severity === "MEDIUM" ? "bg-blue-950 text-blue-400 border border-blue-900" :
                      "bg-slate-900 text-slate-400 border border-slate-800"
                    }`}>
                      {alertItem.severity}
                    </span>
                    <span className="text-slate-500 font-semibold text-[8px]">{alertItem.timestamp}</span>
                  </div>
                  <p className="text-slate-300 font-medium leading-normal">{alertItem.alert}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Simulated Proctor Alerts Control panel */}
          <div className="bg-slate-950/60 border border-slate-850 rounded-xl p-3 flex flex-col gap-2 shadow-inner">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Interactive AI Simulations</span>
            <div className="grid grid-cols-2 gap-2 text-[9px] font-bold">
              <button
                onClick={() => triggerProctorWarning("Multiple faces detected in front of camera", "HIGH")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                👥 Multi-Face
              </button>
              <button
                onClick={() => triggerProctorWarning("Absence of candidate from webcam", "HIGH")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                👤 Absent
              </button>
              <button
                onClick={() => triggerProctorWarning("Frequent head or eye movements away from screen", "MEDIUM")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                👁️ Eye Movement
              </button>
              <button
                onClick={() => triggerProctorWarning("Mobile phone detection", "CRITICAL")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                📱 Mobile Phone
              </button>
              <button
                onClick={() => triggerProctorWarning("Browser tab switching detected", "HIGH")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                💻 Tab Switch
              </button>
              <button
                onClick={() => triggerProctorWarning("Attempted to open unauthorized applications", "CRITICAL")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                🚫 Auth Apps
              </button>
              <button
                onClick={() => triggerProctorWarning("Unusual voice activity through microphone", "MEDIUM")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                🔊 Audio Alert
              </button>
              <button
                onClick={() => triggerProctorWarning("Face spoofing attempt detected using photos/videos", "CRITICAL")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                🎭 Face Spoofing
              </button>
              <button
                onClick={() => triggerProctorWarning("Screen recording or sharing activity detected", "CRITICAL")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                🖥️ Screen Share
              </button>
              <button
                onClick={() => triggerProctorWarning("Repeated internet disconnections/reconnections", "MEDIUM")}
                className="py-1.5 px-1 bg-red-650/20 hover:bg-red-650/35 border border-red-500/30 rounded-lg text-red-400 cursor-pointer"
              >
                🔌 Net Issues
              </button>
            </div>
          </div>
        </section>

        {/* Center: Question Workspace */}
        <section className="lg:col-span-8 p-8 flex flex-col justify-between overflow-y-auto bg-slate-950">
          <div className="max-w-3xl mx-auto w-full space-y-8">
            {/* Question Index Bar */}
            <div className="flex flex-wrap gap-2">
              {assessment.questions.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIdx(idx)}
                  className={`w-8 h-8 rounded-xl font-bold text-xs border transition-all cursor-pointer ${
                    currentIdx === idx
                      ? "bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/20"
                      : answers[assessment.questions[idx].id]
                      ? "bg-slate-800 border-slate-800 text-blue-400"
                      : "bg-slate-900 border-slate-800 text-slate-455 hover:bg-slate-850"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            {/* Question Box */}
            <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-2xl space-y-4">
              <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold px-2.5 py-0.5 rounded-full capitalize">
                {currentQuestion.domain}
              </span>
              <h3 className="text-base font-bold text-slate-200 leading-relaxed">
                {currentQuestion.text}
              </h3>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((option) => {
                const isSelected = answers[currentQuestion.id] === option;
                return (
                  <button
                    key={option}
                    onClick={() => selectOption(currentQuestion.id, option)}
                    className={`w-full text-left p-4 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-blue-600/10 border-blue-550 text-blue-300 shadow-md shadow-blue-500/5"
                        : "bg-slate-900/40 border-slate-850 text-slate-400 hover:bg-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <span>{option}</span>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected ? "border-blue-400 bg-blue-500" : "border-slate-700"
                    }`}>
                      {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Row */}
          <div className="max-w-3xl mx-auto w-full border-t border-slate-900 pt-6 mt-8 flex justify-between items-center">
            <button
              onClick={handlePrev}
              disabled={currentIdx === 0}
              className="py-2.5 px-5 border border-slate-800 hover:border-slate-750 text-xs font-bold rounded-xl text-slate-400 hover:bg-slate-900 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              Previous
            </button>

            {currentIdx < assessment.questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="py-2.5 px-6 bg-blue-650 hover:bg-blue-700 text-xs font-bold rounded-xl text-white shadow-md transition-all cursor-pointer"
              >
                Next Question
              </button>
            ) : (
              <button
                onClick={() => handleSubmit(false)}
                className="py-2.5 px-6 bg-emerald-650 hover:bg-emerald-700 text-xs font-bold rounded-xl text-white shadow-md shadow-emerald-500/10 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Submit Assessment
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default React.memo(AssessmentWindow);
