import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";

export default function CreateProject() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    requiredSkills: "",
    techStack: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const asList = (csv) =>
    csv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => s.toLowerCase());

  const submit = async (e) => {
    e.preventDefault();
    setMsg("");
    if (!form.title.trim()) return setMsg("Title is required.");

    setSubmitting(true);
    try {
      await api.post("/api/projects", {
        title: form.title.trim(),
        description: form.description.trim(),
        requiredSkills: asList(form.requiredSkills),
        techStack: asList(form.techStack),
      });

      // success -> go back to the list
      nav("/projects");
    } catch (err) {
      const m =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? "You must be logged in to create a project."
          : "Failed to create project.");
      setMsg(m);
      // if unauthenticated, send to login
      if (err.response?.status === 401) {
        setTimeout(() => nav("/login"), 800);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Create New Project</h2>
        <Link to="/projects" className="text-blue-600 underline text-sm">
          ← Back
        </Link>
      </div>

      {msg && (
        <div className="mb-3 text-sm px-3 py-2 rounded bg-red-50 text-red-700 border border-red-200">
          {msg}
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        <input
          name="title"
          className="input border p-2 w-full rounded"
          placeholder="Project Title"
          value={form.title}
          onChange={handleChange}
        />

        <textarea
          name="description"
          className="input border p-2 w-full rounded"
          placeholder="Project Description"
          value={form.description}
          onChange={handleChange}
          rows={4}
        />

        <input
          name="requiredSkills"
          className="input border p-2 w-full rounded"
          placeholder="Required Skills (e.g. react,node,mongo)"
          value={form.requiredSkills}
          onChange={handleChange}
        />

        <input
          name="techStack"
          className="input border p-2 w-full rounded"
          placeholder="Tech Stack (e.g. react,express,mongodb)"
          value={form.techStack}
          onChange={handleChange}
        />

        <button
          type="submit"
          disabled={submitting}
          className="btn mt-2 px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-60"
        >
          {submitting ? "Creating…" : "Create Project"}
        </button>
      </form>
    </div>
  );
}
