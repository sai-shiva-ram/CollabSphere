// src/components/ChatBox.jsx
import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import api, { getToken } from "../lib/api";

export default function ChatBox({ projectId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const socketRef = useRef(null);

  // Load existing messages
  useEffect(() => {
    api.get(`/api/messages/${projectId}`).then((r) => setMessages(r.data));
  }, [projectId]);

  // Connect socket with JWT and join room
  useEffect(() => {
    const url = import.meta.env.VITE_API || "http://localhost:5000";
    const token = getToken();

    const s = io(url, {
      auth: { token },
      withCredentials: true,
    });
    socketRef.current = s;

    s.emit("join_project", projectId);

    const onNew = (msg) => {
      // Only append if it's from this project
      const sameProject =
        String(msg.project) === String(projectId) ||
        msg.project?._id === projectId;
      if (sameProject) setMessages((prev) => [...prev, msg]);
    };

    s.on("new_message", onNew);

    return () => {
      s.off("new_message", onNew);
      s.disconnect();
    };
  }, [projectId]);

  const sendMessage = () => {
    if (!text.trim() || !socketRef.current) return;
    socketRef.current.emit("send_message", { projectId, text });
    setText("");
  };

  return (
    <div className="glass p-4 rounded-lg mt-6 max-w-xl">
      <h3 className="font-semibold mb-2">Team Chat</h3>

      <div className="h-64 overflow-y-auto border rounded p-2 bg-white/50">
        {messages.map((m) => (
          <div key={m._id} className="mb-2">
            <span className="font-medium">{m.sender?.name || "User"}:</span>{" "}
            <span>{m.text}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2 mt-2">
        <input
          className="input flex-1"
          placeholder="Type message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage} className="btn bg-blue-600 text-white p-2">
          Send
        </button>
      </div>
    </div>
  );
}
