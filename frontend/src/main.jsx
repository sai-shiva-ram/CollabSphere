import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Projects from "./pages/Projects";
import CreateProject from "./pages/CreateProject";
import Workspace from "./pages/Workspace";
import Portfolio from "./pages/Portfolio";
import "./App.css"; // or App.css if you're using that

function Shell({ children }) {
  return (
    <div>
      <Navbar />
      {children}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>} />
        <Route path="/" element={<Shell><Projects/></Shell>} />
        <Route path="/projects" element={<Shell><Projects/></Shell>} />
        <Route path="/projects/create" element={<Shell><ProtectedRoute><CreateProject/></ProtectedRoute></Shell>} />
        <Route path="/profile" element={<Shell><ProtectedRoute><Profile/></ProtectedRoute></Shell>} />
        <Route path="/workspace/:id" element={<Shell><ProtectedRoute><Workspace/></ProtectedRoute></Shell>} />
        <Route path="/p/:slug" element={<Shell><Portfolio/></Shell>} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById("root")).render(<App />);
