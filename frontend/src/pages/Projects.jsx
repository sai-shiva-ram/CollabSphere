import React from "react";
import { Link } from "react-router-dom";
import api from "../lib/api";

export default function Projects() {
  const [items, setItems] = React.useState([]);
  const [skills, setSkills] = React.useState("");

  React.useEffect(() => {
    api.get("/api/projects", { params: { skills } }).then(r => setItems(r.data));
  }, [skills]);

  const getMatchColor = (percent) => {
    if (percent >= 70) return "bg-green-500";
    if (percent >= 40) return "bg-yellow-500";
    return "bg-red-500";
  };

  const deleteProject = async (id) => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;
    await api.delete(`/api/projects/${id}`);
    setItems(items.filter(p => p._id !== id));
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">Explore Projects</h2>

        {/* ✅ KEEP ONLY ONE NEW PROJECT BUTTON */}
        <Link
          to="/projects/create"
          className="px-3 py-2 rounded bg-blue-600 text-white text-sm"
        >
          + New Project
        </Link>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          className="input border p-2 flex-1 rounded"
          placeholder="Your skills (comma separated): react,node,mongo"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
        />
      </div>

      <ul className="mt-4 space-y-4">
        {items.map((p) => {
          const isOwner = p.createdBy === p.me; // ✅ Check ownership

          return (
            <li key={p._id} className="glass p-5 rounded-xl shadow-md hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <div className="w-full">
                  <div className="font-semibold text-lg flex items-center gap-2">
                    {p.title}

                    {p.matchPercent >= 70 && (
                      <span className="text-green-600 text-xs font-bold bg-green-100 px-2 py-1 rounded">
                        Good Match
                      </span>
                    )}
                    {p.matchPercent < 70 && p.matchPercent >= 40 && (
                      <span className="text-yellow-600 text-xs font-bold bg-yellow-100 px-2 py-1 rounded">
                        Moderate Match
                      </span>
                    )}
                    {p.matchPercent < 40 && (
                      <span className="text-red-600 text-xs font-bold bg-red-100 px-2 py-1 rounded">
                        Low Match
                      </span>
                    )}
                  </div>

                  <div className="text-sm opacity-80 mt-1">
                    Required: {(p.requiredSkills || []).join(", ") || "None"}
                  </div>

                  {/* Match Bar */}
                  <div className="mt-3 w-full bg-gray-200 h-2 rounded-full">
                    <div
                      className={`h-2 rounded-full ${getMatchColor(p.matchPercent)}`}
                      style={{ width: `${p.matchPercent}%` }}
                    />
                  </div>

                  <div className="text-sm mt-1 font-medium">{p.matchPercent}% Match</div>

                  {p.matchPercent < 100 && (p.requiredSkills || []).length > 0 && (
                    <div className="text-xs text-yellow-700 mt-2">
                      Improve match by learning:{" "}
                      {(p.requiredSkills || [])
                        .filter(skill => !(p.userSkills || []).includes(String(skill).toLowerCase()))
                        .join(", ") || "—"}
                    </div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2 ml-4 shrink-0">
                  <Link className="text-blue-600 underline" to={`/workspace/${p._id}`}>
                    Open
                  </Link>

                  {p.isCompleted && (
                    <Link className="text-purple-600 underline" to={`/p/${p.portfolio?.slug || ""}`}>
                      View Portfolio
                    </Link>
                  )}

                  {/* ✅ DELETE BUTTON → ONLY IF OWNER */}
                  {isOwner && (
                    <button
                      className="text-red-600 underline text-sm"
                      onClick={() => deleteProject(p._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
