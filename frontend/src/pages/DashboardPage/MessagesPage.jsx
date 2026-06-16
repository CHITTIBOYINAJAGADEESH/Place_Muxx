import React, { useEffect, useState } from "react";
import { Send, Search, CheckCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { getSocket } from "../../services/socket";
import { useAppSelector } from "../../hooks/useRedux";

const MessagesPage = () => {
  const { user } = useAppSelector((s) => s.auth);
  const [activeChat, setActiveChat] = useState("ai");
  const [messageText, setMessageText] = useState("");
  const [aiMessages, setAiMessages] = useState([]);

  // Mock Recruiter Chats
  const [recruiterChats, setRecruiterChats] = useState([
    {
      id: "recruiter-1",
      name: "Neha Sharma (HR, TechNova)",
      avatar: "👩‍💼",
      role: "Company Recruiter",
      lastMessage: "Please join the technical test session tomorrow at 10 AM.",
      time: "12:30 PM",
      unread: 1,
      messages: [
        { sender: "them", text: "Hello, congratulations on being shortlisted for TechNova Solutions!", time: "10:15 AM" },
        { sender: "me", text: "Thank you Neha! I'm excited about this opportunity.", time: "10:20 AM" },
        { sender: "them", text: "Please join the technical test session tomorrow at 10 AM. Here is the calendar invitation link.", time: "12:30 PM" }
      ]
    },
    {
      id: "recruiter-2",
      name: "Prof. Rajesh (Placement Coordinator)",
      avatar: "👨‍🏫",
      role: "College Placement Cell",
      lastMessage: "Have you submitted your consent form for the off-campus drives?",
      time: "Yesterday",
      unread: 0,
      messages: [
        { sender: "them", text: "Hello, please verify your CGPA records before tomorrow's audit.", time: "Monday" },
        { sender: "me", text: "Yes sir, I have uploaded the transcript on the PlaceMux profile section.", time: "Tuesday" },
        { sender: "them", text: "Have you submitted your consent form for the off-campus drives?", time: "Yesterday" }
      ]
    }
  ]);

  // Connect WebSockets for Gemini AI Helper Room
  useEffect(() => {
    const socket = getSocket();
    if (socket) {
      socket.on("chat_history", (history) => {
        const msgs = history.map(h => ({
          sender: h.sender.includes("AI") ? "them" : "me",
          text: h.text,
          time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setAiMessages(msgs);
      });

      socket.on("new_message", (m) => {
        setAiMessages(prev => {
          // Avoid duplicate appends
          const exists = prev.some(msg => msg.text === m.text && msg.time === new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          if (exists) return prev;
          return [
            ...prev,
            {
              sender: m.sender.includes("AI") ? "them" : "me",
              text: m.text,
              time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
          ];
        });
      });

      return () => {
        socket.off("chat_history");
        socket.off("new_message");
      };
    }
  }, []);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    if (activeChat === "ai") {
      const socket = getSocket();
      if (socket) {
        socket.emit("send_message", {
          sender: user?.full_name || "Student",
          text: messageText.trim(),
          recipientId: "ai"
        });
      } else {
        toast.error("WebSocket server disconnected. Retrying...");
      }
    } else {
      // Append to local recruiter chat
      setRecruiterChats(prev => prev.map(chat => {
        if (chat.id === activeChat) {
          return {
            ...chat,
            lastMessage: messageText.trim(),
            time: "Just Now",
            messages: [
              ...chat.messages,
              { sender: "me", text: messageText.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
            ]
          };
        }
        return chat;
      }));
    }

    setMessageText("");
  };

  const activeChatInfo = activeChat === "ai" 
    ? { name: "Gemini AI Recruiter Helper", avatar: "🤖", role: "AI Assistant", messages: aiMessages }
    : recruiterChats.find(c => c.id === activeChat);

  return (
    <div className="flex bg-white border border-slate-100 rounded-2xl shadow-sm h-[calc(100vh-160px)] min-h-[500px] overflow-hidden max-w-7xl mx-auto animate-fade-in font-sans">
      
      {/* Left panel - Conversations */}
      <div className="w-80 border-r border-slate-100 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs focus:bg-white focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-50">
          {/* AI Helper Room */}
          <button
            onClick={() => setActiveChat("ai")}
            className={`w-full text-left p-4 flex gap-3.5 items-start hover:bg-slate-50 transition-all cursor-pointer ${
              activeChat === "ai" ? "bg-indigo-50/40 border-l-4 border-indigo-650" : ""
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-550/10 text-indigo-650 flex items-center justify-center text-xl border border-indigo-200/50 flex-shrink-0">
              🤖
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between items-baseline gap-2">
                <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1">
                  Gemini AI Helper <Sparkles className="w-3 h-3 text-indigo-555 animate-pulse" />
                </h4>
                <span className="text-[9px] font-semibold text-slate-400">Live</span>
              </div>
              <p className="text-[10px] font-bold text-indigo-650 mt-0.5">Automated Career Guide</p>
              <p className="text-[11px] text-slate-500 truncate mt-1">Ask questions, matching tips, etc...</p>
            </div>
          </button>

          {/* Recruiter Rooms */}
          {recruiterChats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => setActiveChat(chat.id)}
              className={`w-full text-left p-4 flex gap-3.5 items-start hover:bg-slate-50 transition-all cursor-pointer ${
                activeChat === chat.id ? "bg-blue-50/40 border-l-4 border-blue-600" : ""
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-xl border border-slate-200/50 flex-shrink-0">
                {chat.avatar}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-baseline gap-2">
                  <h4 className="text-xs font-bold text-slate-800 truncate">{chat.name}</h4>
                  <span className="text-[9px] font-semibold text-slate-400 whitespace-nowrap">{chat.time}</span>
                </div>
                <p className="text-[10px] font-bold text-blue-600 mt-0.5">{chat.role}</p>
                <p className="text-[11px] text-slate-500 truncate mt-1">{chat.lastMessage}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right panel - Workbox */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50/30">
        {activeChatInfo ? (
          <>
            {/* Header */}
            <div className="h-16 px-6 bg-white border-b border-slate-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-lg border border-slate-200/50">
                {activeChatInfo.avatar || "🤖"}
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800">{activeChatInfo.name}</h3>
                <p className="text-[10px] font-semibold text-slate-400">
                  {activeChatInfo.role} • {activeChat === "ai" ? "Gemini Service Online" : "Active"}
                </p>
              </div>
            </div>

            {/* Messages body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeChatInfo.messages.map((msg, index) => {
                const isMe = msg.sender === "me";
                return (
                  <div key={index} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] rounded-2xl p-3.5 shadow-sm text-xs ${
                      isMe 
                        ? "bg-blue-605 text-white rounded-tr-none" 
                        : activeChat === "ai" 
                          ? "bg-indigo-50/40 border border-indigo-100 text-slate-800 rounded-tl-none" 
                          : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                    }`}>
                      <p className="leading-relaxed font-medium whitespace-pre-line">{msg.text}</p>
                      <div className={`flex items-center justify-end gap-1 mt-1.5 text-[9px] ${
                        isMe ? "text-blue-200" : "text-slate-400"
                      }`}>
                        <span>{msg.time}</span>
                        {isMe && <CheckCheck className="w-3.5 h-3.5 text-blue-100" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom input */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-3">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder={activeChat === "ai" ? "Ask Gemini AI Career Assistant..." : "Type your message here..."}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-xs focus:bg-white focus:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400"
              />
              <button
                type="submit"
                className="w-12 h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-white flex items-center justify-center transition-all shadow-md shadow-blue-500/20 cursor-pointer flex-shrink-0"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            Select a conversation to start messaging.
          </div>
        )}
      </div>

    </div>
  );
};

export default MessagesPage;
