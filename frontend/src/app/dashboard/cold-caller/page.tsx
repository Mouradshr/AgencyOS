"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase";

interface Lead {
  id: string;
  name: string;
  phone: string;
  status: string;
  created_at: string;
}

interface CallLog {
  id: string;
  lead_id: string;
  notes: string;
  outcome: string;
  created_at: string;
}

const statusOptions = ["new", "called", "interested", "not_interested", "meeting_booked"];

const statusStyles: Record<string, string> = {
  new: "bg-blue-50 text-blue-700 ring-blue-600/20",
  called: "bg-yellow-50 text-yellow-700 ring-yellow-600/20",
  interested: "bg-green-50 text-green-700 ring-green-600/20",
  not_interested: "bg-red-50 text-red-700 ring-red-600/20",
  meeting_booked: "bg-purple-50 text-purple-700 ring-purple-600/20",
};

export default function ColdCallerDashboard() {
  const supabase = createClient();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [selectedLead, setSelectedLead] = useState<string | null>(null);
  const [leadNames, setLeadNames] = useState<Record<string, string>>({});
  const [noteText, setNoteText] = useState("");
  const [noteOutcome, setNoteOutcome] = useState("called");

  async function loadLeads() {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    const [leadsRes, logsRes] = await Promise.all([
      supabase.from("leads").select("*").eq("assigned_to", userData.user.id).order("created_at", { ascending: false }),
      supabase.from("call_logs").select("*").eq("called_by", userData.user.id).order("created_at", { ascending: false }),
    ]);

    if (leadsRes.data) {
      setLeads(leadsRes.data);
      const names: Record<string, string> = {};
      leadsRes.data.forEach((l) => {
        names[l.id] = l.name;
      });
      setLeadNames(names);
    }
    if (logsRes.data) setCallLogs(logsRes.data);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadLeads();
  }, []);

  async function updateLeadStatus(leadId: string, status: string) {
    await supabase.from("leads").update({ status }).eq("id", leadId);
    loadLeads();
  }

  async function addCallLog(leadId: string) {
    if (!noteText.trim()) return;
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("call_logs").insert({
      lead_id: leadId,
      notes: noteText,
      outcome: noteOutcome,
      called_by: userData.user?.id,
    });
    await supabase.from("leads").update({ status: noteOutcome }).eq("id", leadId);
    setNoteText("");
    setSelectedLead(null);
    loadLeads();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Cold Caller Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">Manage your assigned leads and log calls.</p>
      </div>

      {/* Assigned Leads */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">My Assigned Leads</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-6 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Phone</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Status</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Update Status</th>
                <th className="px-6 py-3 text-right font-medium text-gray-500">Log Call</th>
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
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                    >
                      {statusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setSelectedLead(selectedLead === lead.id ? null : lead.id)}
                      className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                        selectedLead === lead.id
                          ? "bg-gray-100 text-gray-600"
                          : "bg-gray-900 text-white hover:bg-gray-800"
                      }`}
                    >
                      {selectedLead === lead.id ? "Cancel" : "Add Notes"}
                    </button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-400">
                    No leads assigned to you yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Call Notes Form */}
      {selectedLead && (
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Log Call for {leadNames[selectedLead] || "Lead"}
          </h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Outcome</label>
              <select
                value={noteOutcome}
                onChange={(e) => setNoteOutcome(e.target.value)}
                className="mt-1 rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                {statusOptions
                  .filter((s) => s !== "new")
                  .map((s) => (
                    <option key={s} value={s}>
                      {s.replace("_", " ")}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Notes</label>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                placeholder="What happened during the call?"
              />
            </div>
            <button
              onClick={() => addCallLog(selectedLead)}
              className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              Save Call Log
            </button>
          </div>
        </div>
      )}

      {/* Call History */}
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">My Call History</h2>
        </div>
        <div className="divide-y divide-gray-100">
          {callLogs.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-gray-400">No calls logged yet.</p>
          ) : (
            callLogs.map((log) => {
              const leadName = leadNames[log.lead_id] || "Unknown Lead";
              return (
                <div key={log.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900">{leadName}</p>
                      <p className="mt-1 text-sm text-gray-500">{log.notes}</p>
                    </div>
                    <div className="ml-4 flex flex-col items-end gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${statusStyles[log.outcome]}`}
                      >
                        {log.outcome.replace("_", " ")}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(log.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
