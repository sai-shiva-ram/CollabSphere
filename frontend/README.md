# CollabSphere Frontend (Vite + React + Tailwind)

Quick start (PowerShell):

```powershell
cd "c:\Users\sai\OneDrive\Desktop\CollabSphere\frontend"
npm install
npm run dev
```

Notes:
- API base URL is set to `http://localhost:5000/api` in `src/api.js`. If your backend runs on a different host/port, update that file.
- Authentication uses JWT stored in `localStorage` under the key `token`.
- This is a minimal scaffold: add components, validation, and UI polish as needed.
