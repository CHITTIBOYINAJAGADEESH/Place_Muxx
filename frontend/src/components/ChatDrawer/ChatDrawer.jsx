import React, { useEffect, useRef, useState } from "react";
import { X, Send, Sparkles, Bot, AlertCircle } from "lucide-react";
import { useAppSelector } from "../../hooks/useRedux";
import apiClient from "../../api/client";
import { toast } from "sonner";

const ChatDrawer = ({ isOpen, onClose }) => {
  const { user } = useAppSelector((s) => s.auth);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Initialize chat history from sessionStorage
  useEffect(() => {
    if (!user) return;
    
    const storageKey = `placemux_ai_chat_${user.id}`;
    const saved = sessionStorage.getItem(storageKey);
    
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      // Setup role-based initial greeting
      const userName = user.full_name || user.email.split("@")[0] || "User";
      let greeting = `Hello ${userName}! Welcome to PlaceMux Help Center. How can I assist you today?`;
      
      if (user.role === "student") {
        greeting = `Hi ${userName}! 👋 I am your PlaceMux Career AI Assistant. Ask me anything about job matching, preparing for assessments, or improving your profile stats!`;
      } else if (user.role === "company") {
        greeting = `Hi ${userName}! 👋 I'm your Recruiter Assistant. I can guide you on posting jobs, shortlisting candidates, or reviewing candidate proctoring integrity scores. How can I help you source talent today?`;
      } else if (user.role === "college") {
        greeting = `Hello ${userName}! 👋 I'm your Institutional Assistant. I can assist you with tracking registered student CGPAs, verifying profiles, or accessing placement ratio reports. What can I do for you today?`;
      } else if (user.role === "admin") {
        greeting = `Hello System Administrator ${userName}. AI Assistant is online. Ask me about system configurations, verification requests, or auditing logs.`;
      }

      const initialMessage = {
        id: "greet-1",
        sender: "ai",
        text: greeting,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      
      setMessages([initialMessage]);
      sessionStorage.setItem(storageKey, JSON.stringify([initialMessage]));
    }
  }, [user]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  if (!isOpen) return null;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || isLoading) return;

    const userText = messageText.trim();
    setMessageText("");
    setIsLoading(true);

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    
    if (user) {
      sessionStorage.setItem(`placemux_ai_chat_${user.id}`, JSON.stringify(updatedMessages));
    }

    try {
      // Map local messages to Gemini conversation history format:
      // [{ role: "user" | "model", parts: [{ text: string }] }]
      // Exclude initial greeting if it doesn't fit standard history rules, but keeping it is fine.
      const history = updatedMessages
        .filter(m => m.id !== "greet-1")
        .slice(0, -1) // exclude current message
        .map(m => ({
          role: m.sender === "user" ? "user" : "model",
          parts: [{ text: m.text }]
        }));

      const response = await apiClient.post("/chat", {
        message: userText,
        history
      });

      const aiReply = response.data.data.reply;
      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        text: aiReply,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      const finalMessages = [...updatedMessages, aiMsg];
      setMessages(finalMessages);
      
      if (user) {
        sessionStorage.setItem(`placemux_ai_chat_${user.id}`, JSON.stringify(finalMessages));
      }
    } catch (err) {
      console.error("AI chat error:", err);
      
      const errorMsg = {
        id: `error-${Date.now()}`,
        sender: "ai",
        text: "Sorry, I failed to reach the Gemini server. Please check that the server is running and try again.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isError: true
      };
      
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    if (!window.confirm("Are you sure you want to clear your conversation history?")) return;
    if (!user) return;
    const storageKey = `placemux_ai_chat_${user.id}`;
    sessionStorage.removeItem(storageKey);
    
    // reset to initial greeting
    const userName = user.full_name || user.email.split("@")[0] || "User";
    let greeting = `Hello ${userName}! How can I help you today?`;
    if (user.role === "student") greeting = `Hi ${userName}! 👋 I am your PlaceMux Career AI Assistant. Ask me anything about job matching, preparing for assessments, or improving your profile stats!`;
    else if (user.role === "company") greeting = `Hi ${userName}! 👋 I'm your Recruiter Assistant. I can guide you on posting jobs, shortlisting candidates, or reviewing candidate proctoring integrity scores. How can I help you source talent today?`;
    else if (user.role === "college") greeting = `Hello ${userName}! 👋 I'm your Institutional Assistant. I can assist you with tracking registered student CGPAs, verifying profiles, or accessing placement ratio reports. What can I do for you today?`;
    else if (user.role === "admin") greeting = `Hello System Administrator ${userName}. AI Assistant is online. Ask me about system configurations, verification requests, or auditing logs.`;

    const initialMessage = {
      id: "greet-1",
      sender: "ai",
      text: greeting,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    setMessages([initialMessage]);
    sessionStorage.setItem(storageKey, JSON.stringify([initialMessage]));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div 
        onClick={onClose} 
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px] transition-opacity" 
      />

      {/* Slide-out Drawer */}
      <div className="relative w-full sm:w-[440px] h-full bg-white shadow-2xl flex flex-col z-50 border-l border-slate-100 animate-slide-in">
        
        {/* Header */}
        <div className="h-20 px-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/20">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight flex items-center gap-1.5">
                PlaceMux AI Help Desk 
                <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
              </h3>
              <p className="text-[10px] text-blue-100 font-semibold uppercase tracking-wider">
                Situational Support Online
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleClearHistory}
              title="Clear Chat History"
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all text-xs font-semibold"
            >
              Clear
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div 
                key={msg.id} 
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs mr-2 border border-blue-100 flex-shrink-0">
                    🤖
                  </div>
                )}
                <div className={`max-w-[75%] rounded-2xl p-3.5 shadow-sm text-xs ${
                  isUser 
                    ? "bg-blue-600 text-white rounded-tr-none" 
                    : msg.isError
                      ? "bg-red-50 border border-red-100 text-red-700 rounded-tl-none flex gap-2 items-start"
                      : "bg-white border border-slate-100 text-slate-800 rounded-tl-none"
                }`}>
                  {msg.isError && <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5 text-red-500" />}
                  <div>
                    <p className="leading-relaxed font-medium whitespace-pre-line">{msg.text}</p>
                    <span className={`text-[9px] block mt-1.5 text-right font-semibold ${
                      isUser ? "text-blue-200" : "text-slate-400"
                    }`}>
                      {msg.time}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isLoading && (
            <div className="flex justify-start items-center">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs mr-2 border border-blue-100">
                🤖
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl rounded-tl-none p-3.5 shadow-sm flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form 
          onSubmit={handleSendMessage}
          className="p-4 bg-white border-t border-slate-100 flex gap-2.5 items-center"
        >
          <input 
            type="text"
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Ask Gemini AI Assistant..."
            className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs focus:bg-white focus:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400"
            disabled={isLoading}
          />
          <button 
            type="submit"
            disabled={!messageText.trim() || isLoading}
            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shadow-md flex-shrink-0 cursor-pointer ${
              messageText.trim() && !isLoading
                ? "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20"
                : "bg-slate-100 text-slate-450 shadow-none cursor-not-allowed"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};

export default ChatDrawer;
