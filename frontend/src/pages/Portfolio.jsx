import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../lib/api";

// User Header Information (Fixed for Portfolio & PDF)
const USER_INFO = {
  name: "Sai Shiva Ram",
  email: "saimuthadi@gmail.com",
  github: "https://github.com/sai-shiva-ram",
  linkedin: "https://www.linkedin.com/in/sai-muthadi-464281348",
};

export default function Portfolio() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);

  useEffect(() => {
    api.get(`/api/portfolio/${slug}`).then((r) => setProject(r.data));
  }, [slug]);

  if (!project) return <div className="p-6">Loading...</div>;

  // Convert screenshots to PDF later
  const downloadPDF = () => window.print();

  return (
    <div className="portfolio-container p-8 max-w-4xl mx-auto text-gray-900">

      {/* HEADER */}
      <div className="text-center border-b pb-4">
        <h1 className="text-3xl font-bold">{USER_INFO.name}</h1>
        <p className="text-sm opacity-80">
          {USER_INFO.email} •{" "}
          <a href={USER_INFO.github} target="_blank" className="underline">GitHub</a> •{" "}
          <a href={USER_INFO.linkedin} target="_blank" className="underline">LinkedIn</a>
        </p>
      </div>

      {/* PROJECT TITLE */}
      <h2 className="text-2xl font-semibold mt-6">{project.title}</h2>
      <p className="opacity-75 mt-1">{project.portfolio?.problemStatement || project.description}</p>

      {/* TECH STACK */}
      <div className="mt-6">
        <h3 className="font-semibold">Tech Stack</h3>
        <div className="flex flex-wrap gap-2 mt-2">
          {(project.techStack || []).map((t) => (
            <span key={t} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* TEAM MEMBERS */}
      <div className="mt-6">
        <h3 className="font-semibold">Team Members</h3>
        <ul className="mt-2 space-y-1">
          {project.members.map((m) => (
            <li key={m.user._id} className="text-sm">
              {m.user.name} — <span className="opacity-75">{m.role}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* SCREENSHOTS SECTION */}
      {project.portfolio?.screenshots?.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold mb-2">Screenshots</h3>
          <div className="grid grid-cols-2 gap-4">
            {project.portfolio.screenshots.map((src, i) => (
              <img key={i} src={src} alt="Screenshot" className="rounded shadow" />
            ))}
          </div>
        </div>
      )}

      {/* GitHub Link */}
      {project.portfolio?.githubRepo && (
        <div className="mt-6">
          <a href={project.portfolio.githubRepo} target="_blank" className="px-4 py-2 bg-purple-600 text-white rounded">
            View GitHub Repo
          </a>
        </div>
      )}

      {/* PDF BUTTON */}
      <button
        onClick={downloadPDF}
        className="mt-8 px-4 py-2 bg-black text-white rounded shadow-md hover:opacity-90"
      >
        Download Portfolio as PDF 📄
      </button>

      <div className="mt-4">
        <Link to="/projects" className="underline text-blue-600">← Back to Projects</Link>
      </div>
    </div>
  );
}
