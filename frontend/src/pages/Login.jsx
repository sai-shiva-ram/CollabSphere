import React, { useState } from "react";
import api, { setToken } from "../lib/api";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/api/auth/login", { email, password });
      setToken(data.token);
      nav("/projects");
    } catch (e) {
      setMsg(e.response?.data?.message || "Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-purple-100">
      <div className="glass p-8 rounded-2xl shadow-xl max-w-md w-full border border-white/40">
        
        <h1 className="text-3xl font-bold text-center mb-2">Welcome Back</h1>
        <p className="text-center text-gray-600 mb-6">Login to your workspace</p>

        <form className="space-y-4" onSubmit={submit}>
          <input
            className="input"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="input"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {msg && <p className="text-red-500 text-sm text-center">{msg}</p>}

          <button type="submit" className="btn w-full text-center">
            Login
          </button>
        </form>

        <p className="text-center text-sm mt-4 text-gray-700">
          No account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold underline">
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}
