"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

interface Project {
  id: string;
  client_name: string;
  status: string;
  notes: string;
  created_at: string;
}

const statusOptions = ["not_started", "in_progress", "completed"];

const statusStyles: Record<string, string> = {
  not_started: "bg-gray-50 text-gray-700 ring-gray-600/20",
  in_progress: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
  completed: "bg-green-50 text-green-700 ring-green-600/20",
};

export default function DeveloperDashboard() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [editNotes, setEditNotes] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});

  async function loadProjects() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const { data } = await supabase
      .from("projects")
      .select("*")
      .eq("assigned_to", userData.user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setProjects(data);
      const notes: Record<string, string> = {};
      data.forEach((p) => {
        notes[p.id] = p.notes || "";
      });
      setEditNotes(notes);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProjects();
  }, []);

  async function updateStatus(projectId: string, status: string) {
    await supabase.from("projects").update({ status }).eq("id", projectId);
    loadProjects();
  }

  async function saveNotes(projectId: string) {
    setSaving((prev) => ({ ...prev, [projectId]: true }));
    await supabase.from("projects").update({ notes: editNotes[projectId] }).eq("id", projectId);
    setSaving((prev) => ({ ...prev, [projectId]: false }));
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Developer Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your assigned projects.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Total Projects</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{projects.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">In Progress</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">
            {projects.filter((p) => p.status === "in_progress").length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Completed</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">
            {projects.filter((p) => p.status === "completed").length}
          </p>
        </div>
      </div>

      {/* Projects */}
      {projects.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center text-sm text-gray-400">
          No projects assigned to you yet.
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.id} className="rounded-xl border border-gray-200 bg-white p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{project.client_name}</h3>
                  <p className="mt-0.5 text-sm text-gray-500">
                    Created {new Date(project.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={project.status}
                    onChange={(e) => updateStatus(project.id, e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[project.status]}`}
                  >
                    {project.status.replace("_", " ")}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700">Notes / Updates</label>
                <div className="mt-1 flex gap-2">
                  <textarea
                    value={editNotes[project.id] || ""}
                    onChange={(e) =>
                      setEditNotes((prev) => ({
                        ...prev,
                        [project.id]: e.target.value,
                      }))
                    }
                    rows={2}
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    placeholder="Add project notes, updates, or progress..."
                  />
                  <button
                    onClick={() => saveNotes(project.id)}
                    disabled={saving[project.id]}
                    className="self-end rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800 disabled:bg-gray-400"
                  >
                    {saving[project.id] ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
