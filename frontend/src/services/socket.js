import { io } from "socket.io-client";

let socket = null;

export const initSocket = (userId) => {
  if (socket) return socket;
  const wsUrl = import.meta.env.VITE_API_URL 
    ? import.meta.env.VITE_API_URL.replace("/api", "") 
    : "http://localhost:5000";
  
  socket = io(wsUrl, {
    query: { userId }
  });
  console.log(`🔌 Socket initialized for user: ${userId}`);
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log("🔌 Socket disconnected");
  }
};
