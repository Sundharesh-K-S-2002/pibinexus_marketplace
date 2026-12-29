"use client";

import { useCallback, useEffect, useState } from "react";
import { FaCheck, FaTimes, FaBan, FaSearch } from "react-icons/fa";

const TABS = [
  { key: "pending_verification", label: "Pending" },
  { key: "active", label: "Active" },
  { key: "rejected", label: "Rejected" },
  { key: "suspended", label: "Suspended" },
  { key: "all", label: "All" },
];

const ROLE_LABELS = {
  buyer: "Buyer",
  seller: "Seller",
  fund_investor: "Fund Investor",
  fund_raiser: "Fund Raiser",
};

const STATUS_BADGE = {
  pending_verification: "bg-amber-50 text-amber-700 border-amber-200",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  suspended: "bg-slate-100 text-slate-700 border-slate-300",
};

export default function AdminVerificationsPage() {
  const [tab, setTab] = useState("pending_verification");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadUsers = useCallback(async (statusKey) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?status=${statusKey}`, { cache: "no-store" });
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers(tab);
  }, [tab, loadUsers]);

  const updateStatus = async (userId, status) => {
    setBusyId(userId);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status }),
      });
      if (res.ok) {
        await loadUsers(tab);
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Failed to update user status.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.companyName || "").toLowerCase().includes(q) ||
      (u.role || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">User Verifications</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Approve, reject, or suspend Buyer, Seller, Fund Investor, and Fund Raiser accounts.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 bg-white border border-slate-200 p-1 rounded-xl w-fit">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                tab === t.key ? "bg-[#008f70] text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, company..."
            className="w-full pl-8 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-[#008f70]"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading users...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">No users found in this status.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role / Type</th>
                  <th className="py-3 px-4">Company</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-xs text-slate-500">{u.email}</div>
                      {u.phoneNumber && <div className="text-[11px] text-slate-400">{u.phoneNumber}</div>}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800">{ROLE_LABELS[u.role] || u.role}</div>
                      <div className="text-[11px] text-slate-400 capitalize">{u.accountType}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{u.companyName || "—"}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                          STATUS_BADGE[u.status] || "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {u.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        {u.status !== "active" && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => updateStatus(u.id, "active")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <FaCheck className="text-[10px]" /> Approve
                          </button>
                        )}
                        {u.status === "pending_verification" && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => updateStatus(u.id, "rejected")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <FaTimes className="text-[10px]" /> Reject
                          </button>
                        )}
                        {u.status === "active" && (
                          <button
                            type="button"
                            disabled={busyId === u.id}
                            onClick={() => updateStatus(u.id, "suspended")}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <FaBan className="text-[10px]" /> Suspend
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
