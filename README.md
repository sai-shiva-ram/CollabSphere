# CollabSphere - Backend Scaffold

This is a minimal backend scaffold for CollabSphere (project collaboration platform).

Features included:
- Express server
- Mongoose models for User, Project, Task, Message
- JWT authentication (register/login)
- Basic project creation & search endpoints
- Socket.io integration for project chat (saves messages)

Environment variables (create a `.env` file):

- MONGO_URI - MongoDB connection string (e.g., from Mongo Atlas)
- JWT_SECRET - secret used to sign JWT tokens
- PORT - optional, default 5000

Quick start (PowerShell):

```powershell
cd "c:\Users\sai\OneDrive\Desktop\CollabSphere"
npm install
# create .env with MONGO_URI and JWT_SECRET
npm run dev
```

Next steps:
- Add frontend (React + Tailwind)
- Add tests and CI
- Harden auth/validation and add role checks
