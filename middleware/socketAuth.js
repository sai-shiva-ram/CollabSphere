// middleware/socketAuth.js (ESM)
import jwt from "jsonwebtoken";

export function requireAuthSocket(socket, next) {
  try {
    // Prefer auth token sent via socket.io auth, fallback to Authorization header
    const header = socket.handshake.headers?.authorization || "";
    const token =
      socket.handshake.auth?.token ||
      (header.startsWith("Bearer ") ? header.slice(7) : null);

    if (!token) return next(new Error("unauthorized"));

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = payload.sub || payload.id; // will be used when creating Message
    return next();
  } catch (e) {
    return next(new Error("invalid token"));
  }
}
