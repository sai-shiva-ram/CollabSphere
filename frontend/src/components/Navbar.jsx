import React from "react";
import { Link, useLocation } from "react-router-dom";
import { clearToken } from "../lib/api";

export default function Navbar() {
  const location = useLocation();
  const hideOnAuth = ["/login", "/register"].includes(location.pathname);

  if (hideOnAuth) return null;

  const logout = () => {
    clearToken();
    window.location.href = "/login";
  };

  return (
    <nav className="backdrop-blur-xl bg-white/30 border-b border-white/40 shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex justify-between items-center">
        
        <Link to="/projects" className="text-xl font-semibold tracking-tight">
          CollabSphere
        </Link>

        <div className="flex items-center gap-6 text-sm font-medium">
          <Link to="/projects" className="hover:text-blue-600">
            Projects
          </Link>

          <Link to="/profile" className="hover:text-blue-600">
            Profile
          </Link>

          <button
            onClick={logout}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-md transition text-xs"
          >
            Logout
          </button>
        </div>

      </div>
    </nav>
  );
}
