import React, { useEffect, useState } from "react";
import api from "../lib/api";

export default function Profile() {
  const [me, setMe] = useState(null);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({
    name: "",
    bio: "",
    skills: "",
    github: "",
    linkedin: ""
  });

  const load = async () => {
    const { data } = await api.get("/api/users/me");
    setMe(data);
    setForm({
      name: data.name || "",
      bio: data.bio || "",
      skills: (data.skills || []).join(", "),
      github: data.github || "",
      linkedin: data.linkedin || "",
    });
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    await api.patch("/api/users/me", {
      ...form,
      skills: form.skills.split(",").map(s => s.trim().toLowerCase())
    });
    setEdit(false);
    load();
  };

  if (!me) return <div className="p-6">Loading…</div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">My Profile</h1>
      
      <div className="glass p-6 rounded-2xl shadow-xl border border-white/40">
        {!edit ? (
          <>
            <div className="mb-4">
              <div className="text-2xl font-semibold">{me.name}</div>
              <div className="text-gray-600">{me.email}</div>
            </div>

            <p className="mt-2 text-gray-800 whitespace-pre-line">
              {me.bio || "No bio added yet."}
            </p>

            <div className="mt-4">
              <span className="font-semibold">Skills: </span>
              {me.skills?.length > 0 ? (
                <span className="text-sm">{me.skills.join(", ")}</span>
              ) : (
                <span className="text-gray-500 text-sm">Not added yet</span>
              )}
            </div>

            <div className="mt-4 flex gap-4 text-blue-700 underline text-sm">
              {me.github && <a href={me.github} target="_blank" rel="noopener noreferrer">GitHub</a>}
              {me.linkedin && <a href={me.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
            </div>

            <button className="btn mt-6" onClick={() => setEdit(true)}>
              Edit Profile
            </button>
          </>
        ) : (
          <>
            <div className="space-y-4">

              <input
                className="input"
                placeholder="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />

              <textarea
                className="input h-24"
                placeholder="Bio"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />

              <input
                className="input"
                placeholder="Skills (comma separated)"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />

              <input
                className="input"
                placeholder="GitHub Profile Link"
                value={form.github}
                onChange={(e) => setForm({ ...form, github: e.target.value })}
              />

              <input
                className="input"
                placeholder="LinkedIn Profile Link"
                value={form.linkedin}
                onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              />
            </div>

            <div className="flex gap-3 mt-6">
              <button className="btn" onClick={save}>Save</button>
              <button className="px-4 py-2 rounded-lg border border-gray-400 hover:bg-gray-100 transition"
                onClick={() => setEdit(false)}
              >
                Cancel
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
