"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendNotification = exports.initSocket = void 0;

const { Server } = require("socket.io");
const geminiService = require("./geminiService");

let io;
const chatHistory = [
  {
    id: "init-1",
    sender: "Gemini AI Recruiter Helper",
    text: "Hello! I am your AI Recruiter Helper. Ask me anything about job matches, interview prep, or resume improvements!",
    timestamp: new Date().toISOString()
  }
];

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.handshake.query.userId;
    if (userId) {
      socket.join(userId);
      console.log(`🔌 Client connected and joined room: ${userId}`);
    }

    // Send history on connect
    socket.emit("chat_history", chatHistory);

    socket.on("send_message", async (msg) => {
      // msg = { sender: string, text: string, recipientId: string }
      const studentMsg = {
        id: String(Date.now()),
        sender: msg.sender || "Student",
        text: msg.text,
        timestamp: new Date().toISOString()
      };
      
      chatHistory.push(studentMsg);
      io.emit("new_message", studentMsg);

      // Trigger AI responder if targeted
      if (msg.recipientId === "ai" || msg.text.toLowerCase().includes("ai") || msg.text.toLowerCase().includes("gemini")) {
        try {
          const thread = chatHistory.slice(-6).map(c => ({
            role: c.sender.includes("AI") ? "model" : "user",
            parts: [{ text: c.text }]
          }));
          
          const responseText = await geminiService.getAIChatResponse(msg.text, thread);
          
          const aiMsg = {
            id: String(Date.now() + 1),
            sender: "Gemini AI Recruiter Helper",
            text: responseText,
            timestamp: new Date().toISOString()
          };
          
          chatHistory.push(aiMsg);
          io.emit("new_message", aiMsg);
        } catch (err) {
          console.error("Gemini socket chat error:", err);
        }
      }
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Client disconnected`);
    });
  });

  return io;
};
exports.initSocket = initSocket;

const sendNotification = (userId, notification) => {
  // notification = { id: string, text: string, date: string, type: string }
  if (io) {
    if (userId) {
      io.to(userId).emit("notification", notification);
    } else {
      io.emit("notification", notification);
    }
  }
};
exports.sendNotification = sendNotification;

const createAndSendNotification = async (userId, data) => {
  const { prisma } = require("../config/database");
  
  const text = data.text || data.description || "";
  const type = data.type || "SYSTEM";
  let title = data.title;
  if (!title) {
    if (type === "VERIFICATION") title = "Verification Status Update";
    else if (type === "APPLICATION") title = "Job Application Update";
    else if (type === "PLACEMENTS") title = "New Placement Alert";
    else title = "System Alert";
  }

  let savedNotif = null;
  if (userId) {
    try {
      savedNotif = await prisma.notification.create({
        data: {
          user_id: userId,
          title,
          description: text,
          type,
          read: false
        }
      });
    } catch (e) {
      console.error("Failed to save notification in DB:", e);
    }
  }

  const payload = {
    id: savedNotif ? savedNotif.id : (data.id || String(Date.now())),
    title,
    text,
    date: savedNotif ? savedNotif.created_at.toISOString() : (data.date || new Date().toISOString()),
    type,
    read: false
  };

  sendNotification(userId, payload);
  return savedNotif;
};
exports.createAndSendNotification = createAndSendNotification;

