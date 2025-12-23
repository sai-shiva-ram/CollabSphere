import React, { useState } from "react";
import api, { setToken } from "../lib/api";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");

    // 🔒 Frontend validation (VERY IMPORTANT)
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setMsg("All fields are required");
      return;
    }

    try {
      await api.post("/api/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password.trim(),
      });

      const { data } = await api.post("/api/auth/login", {
        email: form.email.trim(),
        password: form.password.trim(),
      });

      setToken(data.token);
      nav("/projects");
    } catch (e) {
      setMsg(e.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-purple-50 to-blue-100">
      <div className="glass p-8 rounded-2xl shadow-xl max-w-md w-full border border-white/40">
        
        <h1 className="text-3xl font-bold text-center mb-2">Create Account</h1>
        <p className="text-center text-gray-600 mb-6">
          Join real-world project collaborations
        </p>

        <form className="space-y-4" onSubmit={submit}>
          <input
            className="input"
            type="text"
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            required
          />

          <input
            className="input"
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <input
            className="input"
            type="password"
            name="password"
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            minLength={6}
            required
          />

          {msg && (
            <p className="text-red-500 text-sm text-center">{msg}</p>
          )}

          <button type="submit" className="btn w-full">
            Register
          </button>
        </form>

        <p className="text-center text-sm mt-4 text-gray-700">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-blue-600 font-semibold underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
