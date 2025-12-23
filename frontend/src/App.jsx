import React, { useState, useEffect } from 'react'
import { Routes, Route, Link, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Projects from './pages/Projects'
import { setAuthToken } from './api'
import { BrowserRouter } from "react-router-dom";
import CreateProject from "./pages/CreateProject";

<BrowserRouter future={{ v7_relativeSplatPath: true }}>
  <App />
</BrowserRouter>
function App(){
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  // ensure axios has the auth header on app load or when token changes
  useEffect(() => {
    if(token){ setAuthToken(token) }
    else { setAuthToken(null) }
  }, [token])

  // listen for auth changes (emitted by Login/Register) to update UI without full reload
  useEffect(() => {
    const handler = () => setToken(localStorage.getItem('token'))
    window.addEventListener('authChanged', handler)
    return () => window.removeEventListener('authChanged', handler)
  }, [])
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto p-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold">CollabSphere</h1>
          <nav className="space-x-4">
            {token ? (
              <>
                <Link to="/projects" className="text-sm text-slate-600 hover:underline">Projects</Link>
                <button onClick={()=>{localStorage.removeItem('token'); window.location.href='/login'}} className="ml-2 text-sm text-red-500">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-slate-600 hover:underline">Login</Link>
                <Link to="/register" className="ml-2 text-sm text-slate-600 hover:underline">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <Routes>
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/projects" element={token ? <Projects/> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to={token?'/projects':'/login'} />} />
          <Route path="/create" element={<CreateProject />} />
          <Route path="/workspace/*" element={<Workspace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
