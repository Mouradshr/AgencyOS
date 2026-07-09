"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

interface Lead {
  id: string;
  name: string;
  phone: string;
  status: string;
  assigned_to: string | null;
  created_at: string;
}

interface Project {
  id: string;
  client_name: string;
  status: string;
  assigned_to: string | null;
  notes: string;
  created_at: string;
}

interface User {
  id: string;
  name: string;
  role: string;
}

export default function CEODashboard() {
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadPhone, setNewLeadPhone] = useState("");
  const [newClientName, setNewClientName] = useState("");

  async function loadData() {
    const [leadsRes, projectsRes, usersRes] = await Promise.all([
      supabase.from("leads").select("*").order("created_at", { ascending: false }),
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("users").select("*").order("name"),
    ]);
    if (leadsRes.data) setLeads(leadsRes.data);
    if (projectsRes.data) setProjects(projectsRes.data);
    if (usersRes.data) setUsers(usersRes.data);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  async function addLead() {
    if (!newLeadName.trim() || !newLeadPhone.trim()) return;
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("leads").insert({
      name: newLeadName,
      phone: newLeadPhone,
      created_by: userData.user?.id,
    });
    setNewLeadName("");
    setNewLeadPhone("");
    loadData();
  }

  async function addProject() {
    if (!newClientName.trim()) return;
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("projects").insert({
      client_name: newClientName,
      created_by: userData.user?.id,
    });
    setNewClientName("");
    loadData();
  }

  async function assignLead(leadId: string, userId: string) {
    await supabase.from("leads").update({ assigned_to: userId || null }).eq("id", leadId);
    loadData();
  }

  async function assignProject(projectId: string, userId: string) {
    await supabase.from("projects").update({ assigned_to: userId || null }).eq("id", projectId);
    loadData();
  }

  async function deleteLead(id: string) {
    await supabase.from("leads").delete().eq("id", id);
    loadData();
  }

  async function deleteProject(id: string) {
    await supabase.from("projects").delete().eq("id", id);
    loadData();
  }

  const coldCallers = users.filter((u) => u.role === "cold_caller");
  const developers = users.filter((u) => u.role === "developer");

  const statusStyles: Record<string, string> = {
    new: "bg-blue-50 text-blue-700 ring-blue-600/20",
    called: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
    interested: "bg-green-50 text-green-700 ring-green-600/20",
    not_interested: "bg-red-50 text-red-700 ring-red-600/20",
    meeting_booked: "bg-purple-50 text-purple-700 ring-purple-600/20",
    not_started: "bg-gray-50 text-gray-700 ring-gray-600/20",
    in_progress: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
    completed: "bg-green-50 text-green-700 ring-green-600/20",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">CEO Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage leads, projects, and your team.</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Total Leads</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{leads.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Total Projects</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{projects.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Cold Callers</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{coldCallers.length}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm font-medium text-gray-500">Developers</p>
          <p className="mt-1 text-3xl font-semibold text-gray-900">{developers.length}</p>
        </div>
      </div>

      {/* Add Lead */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Add New Lead</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            type="text"
            value={newLeadName}
            onChange={(e) => setNewLeadName(e.target.value)}
            placeholder="Lead name"
            className="min-w-[200px] flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <input
            type="text"
            value={newLeadPhone}
            onChange={(e) => setNewLeadPhone(e.target.value)}
            placeholder="Phone number"
            className="min-w-[200px] flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <button
            onClick={addLead}
            className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Add Lead
          </button>
        </div>
      </div>

      {/* Leads Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">All Leads</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Phone</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Assigned To</th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{lead.name}</td>
                  <td className="px-6 py-4 text-gray-600">{lead.phone}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[lead.status]}`}
                    >
                      {lead.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={lead.assigned_to || ""}
                      onChange={(e) => assignLead(lead.id, e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    >
                      <option value="">Unassigned</option>
                      {coldCallers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => deleteLead(lead.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400">
                    No leads yet. Add your first lead above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Project */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Add New Project</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <input
            type="text"
            value={newClientName}
            onChange={(e) => setNewClientName(e.target.value)}
            placeholder="Client name"
            className="min-w-[200px] flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
          />
          <button
            onClick={addProject}
            className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
          >
            Add Project
          </button>
        </div>
      </div>

      {/* Projects Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">All Projects</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-3 text-left font-medium text-gray-500">Client</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Assigned To</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Notes</th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-900">{project.client_name}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[project.status]}`}
                    >
                      {project.status.replace("_", " ")}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={project.assigned_to || ""}
                      onChange={(e) => assignProject(project.id, e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    >
                      <option value="">Unassigned</option>
                      {developers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="max-w-[200px] truncate px-6 py-4 text-gray-500">
                    {project.notes || "\u2014"}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => deleteProject(project.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400">
                    No projects yet. Add your first project above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employees */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Employees</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-gray-500">Cold Callers</h3>
            <div className="mt-3 space-y-3">
              {coldCallers.map((caller) => {
                const assignedLeads = leads.filter((l) => l.assigned_to === caller.id);
                const called = assignedLeads.filter((l) => l.status !== "new");
                const interested = assignedLeads.filter(
                  (l) => l.status === "interested" || l.status === "meeting_booked"
                );
                return (
                  <div
                    key={caller.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-gray-900">{caller.name}</span>
                    <span className="text-xs text-gray-500">
                      {interested.length} interested &middot; {called.length} called &middot;{" "}
                      {assignedLeads.length} total
                    </span>
                  </div>
                );
              })}
              {coldCallers.length === 0 && (
                <p className="text-sm text-gray-400">No cold callers yet.</p>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500">Web Developers</h3>
            <div className="mt-3 space-y-3">
              {developers.map((dev) => {
                const devProjects = projects.filter((p) => p.assigned_to === dev.id);
                const completed = devProjects.filter((p) => p.status === "completed");
                const inProgress = devProjects.filter((p) => p.status === "in_progress");
                return (
                  <div
                    key={dev.id}
                    className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
                  >
                    <span className="text-sm font-medium text-gray-900">{dev.name}</span>
                    <span className="text-xs text-gray-500">
                      {completed.length} done &middot; {inProgress.length} in progress &middot;{" "}
                      {devProjects.length} total
                    </span>
                  </div>
                );
              })}
              {developers.length === 0 && (
                <p className="text-sm text-gray-400">No developers yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
