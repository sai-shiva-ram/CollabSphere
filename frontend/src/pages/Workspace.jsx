import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../lib/api";
import ChatBox from "../components/ChatBox";

export default function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [editing, setEditing] = useState(false);

  const [newTask, setNewTask] = useState({ title: "", description: "" });

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    requiredSkills: "",
    techStack: ""
  });

  // ---------- FETCH ----------
  const fetchData = async () => {
    const p = await api.get(`/api/projects/${id}`);
    const t = await api.get(`/api/tasks/project/${id}`);

    setProject(p.data);
    setTasks(t.data);

    setEditData({
      title: p.data.title,
      description: p.data.description,
      requiredSkills: (p.data.requiredSkills || []).join(", "),
      techStack: (p.data.techStack || []).join(", ")
    });
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  if (!project) return <div className="p-6">Loading...</div>;

  const me = String(project.me);

  const isOwner = String(project.createdBy) === me;

  const isMember =
    isOwner ||
    project.members?.some(
      m => String(m.user?._id || m.user) === me
    );

  // ---------- ACTIONS ----------
  const requestJoin = async () => {
    try {
      await api.post(`/api/projects/${id}/join`, {
        message: "I'd like to join this project"
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Join failed");
    }
  };

  const createTask = async () => {
    if (!newTask.title.trim()) return;
    await api.post("/api/tasks", { ...newTask, projectId: id });
    setNewTask({ title: "", description: "" });
    fetchData();
  };

  const updateStatus = async (taskId, status) => {
    await api.patch(`/api/tasks/${taskId}`, { status });
    fetchData();
  };

  const deleteProject = async () => {
    if (!window.confirm("Delete this project?")) return;
    await api.delete(`/api/projects/${id}`);
    navigate("/projects");
  };

  const saveEdit = async () => {
    await api.patch(`/api/projects/${id}`, {
      title: editData.title,
      description: editData.description,
      requiredSkills: editData.requiredSkills.split(",").map(s => s.trim()),
      techStack: editData.techStack.split(",").map(s => s.trim())
    });
    setEditing(false);
    fetchData();
  };

  const group = (status) => tasks.filter(t => t.status === status);

  return (
    <div className="p-6 max-w-6xl mx-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{project.title}</h1>

        {isOwner && (
          <div className="flex gap-2">
            <button className="btn bg-yellow-500" onClick={() => setEditing(true)}>Edit</button>
            <button className="btn bg-red-600" onClick={deleteProject}>Delete</button>
          </div>
        )}
      </div>

      <p className="opacity-80">{project.description}</p>

      {/* JOIN */}
      {!isOwner && !isMember && !project.hasRequested && (
        <button
          className="btn mt-4 bg-blue-600 text-white"
          onClick={requestJoin}
        >
          Request to Join
        </button>
      )}

      {project.hasRequested && (
        <p className="text-yellow-600 mt-2">Join request pending approval</p>
      )}

      {/* OWNER JOIN REQUESTS */}
      {isOwner && project.joinRequests?.length > 0 && (
        <div className="glass p-4 mt-6 rounded-xl max-w-lg">
          <h3 className="font-semibold mb-3">Join Requests</h3>

          {project.joinRequests.map(req => (
            <div key={req._id} className="flex justify-between mb-2">
              <div>
                <p>{req.user.name}</p>
                <p className="text-xs opacity-70">{req.user.email}</p>
              </div>
              <div className="flex gap-2">
                <button
                  className="px-3 py-1 bg-green-600 text-white rounded"
                  onClick={async () => {
                    await api.post(`/api/projects/${id}/join/${req._id}/approve`);
                    fetchData();
                  }}
                >
                  Approve
                </button>
                <button
                  className="px-3 py-1 bg-red-600 text-white rounded"
                  onClick={async () => {
                    await api.post(`/api/projects/${id}/join/${req._id}/reject`);
                    fetchData();
                  }}
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TASK BOARD */}
      {isMember && (
        <div className="grid grid-cols-3 gap-6 mt-8">
          <Column title="To Do" tasks={group("TODO")} move={t => updateStatus(t._id, "IN_PROGRESS")} />
          <Column title="In Progress" tasks={group("IN_PROGRESS")} move={t => updateStatus(t._id, "DONE")} />
          <Column title="Done" tasks={group("DONE")} />
        </div>
      )}

      {/* ADD TASK */}
      {isMember && (
        <div className="glass p-4 mt-6 max-w-lg rounded-xl">
          <input className="input" placeholder="Task title"
            value={newTask.title}
            onChange={e => setNewTask({ ...newTask, title: e.target.value })} />
          <textarea className="input mt-2" placeholder="Description"
            value={newTask.description}
            onChange={e => setNewTask({ ...newTask, description: e.target.value })} />
          <button className="btn mt-3" onClick={createTask}>Create Task</button>
        </div>
      )}

      {/* FILE UPLOAD */}
      {isMember && (
        <div className="glass p-4 mt-6 max-w-lg rounded-xl">
          <input type="file" onChange={async e => {
            const form = new FormData();
            form.append("file", e.target.files[0]);
            await api.post(`/api/upload/project/${id}`, form);
            fetchData();
          }} />

          <ul className="mt-3">
            {project.files?.map((f, i) => (
              <li key={i}>
                <a href={`http://localhost:5000${f.url}`} target="_blank" className="text-blue-600 underline">
                  {f.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CHAT */}
      {isMember && <ChatBox projectId={id} />}
    </div>
  );
}

function Column({ title, tasks, move }) {
  return (
    <div className="glass p-4 rounded-xl min-h-[300px]">
      <h3 className="font-semibold mb-2">{title}</h3>
      {tasks.map(t => (
        <div key={t._id} className="p-2 mb-2 border rounded">
          <p>{t.title}</p>
          {move && <button className="text-xs underline" onClick={() => move(t)}>Move →</button>}
        </div>
      ))}
    </div>
  );
}
