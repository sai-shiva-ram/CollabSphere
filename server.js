// server.js
import 'dotenv/config';
import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

import projectRoutes from "./routes/projects.js";
import taskRoutes from "./routes/tasks.js";
import authRoutes from "./routes/auth.js";
import uploadRoutes from "./routes/uploads.js";
import messageRoutes from "./routes/messages.js";
import userRoutes from "./routes/user.js";
import { requireAuthSocket } from "./middleware/socketAuth.js";

const app = express();
const server = http.createServer(app);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ================= CORS (LOCAL ONLY) ================= */
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173"
];
if (process.env.CLIENT_URL) {
  allowedOrigins.push(process.env.CLIENT_URL);
}

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // allow Postman
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true
}));

app.use(express.json());

/* ================= STATIC ================= */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ================= ROUTES ================= */
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);

/* ================= SOCKET.IO ================= */
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true
  }
});

io.use(requireAuthSocket);

io.on("connection", socket => {
  console.log("Socket connected:", socket.userId);

  socket.on("join_project", projectId => {
    socket.join(projectId);
  });
});

/* ================= DATABASE ================= */
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.error(err));
} else {
  console.warn('MONGO_URI not set; skipping DB connection (development mode).');
}

/* ================= START ================= */
const PORT = process.env.PORT || 5000;
server.listen(PORT, () =>
  console.log("Server running on port", PORT)
);

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} already in use. Start with PORT env var set or kill the process using the port.`);
    return;
  }
  console.error('Server error:', err);
});
