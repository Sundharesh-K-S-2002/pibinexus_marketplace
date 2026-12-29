"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FaUsers, FaClock, FaBuilding, FaBriefcase, FaArrowRight } from "react-icons/fa";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-slate-500">Loading dashboard...</div>;
  }

  const cards = [
    {
      label: "Pending Verifications",
      value: stats?.statusCounts?.pending_verification ?? 0,
      icon: FaClock,
      color: "text-amber-600 bg-amber-50",
    },
    {
      label: "Total Users",
      value: stats?.totalUsers ?? 0,
      icon: FaUsers,
      color: "text-blue-600 bg-blue-50",
    },
    {
      label: "Companies",
      value: stats?.totalCompanies ?? 0,
      icon: FaBuilding,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Active Teasers",
      value: stats?.activeTeasers ?? 0,
      icon: FaBriefcase,
      color: "text-indigo-600 bg-indigo-50",
    },
  ];

  const roleLabels = [
    { key: "buyer", label: "Buyer" },
    { key: "seller", label: "Seller" },
    { key: "fund_investor", label: "Fund Investor" },
    { key: "fund_raiser", label: "Fund Raiser" },
  ];

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Overview of your Marketplace accounts and activity.</p>
        </div>
        <Link
          href="/admin/verifications"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#008f70] hover:bg-[#007058] text-white text-sm font-semibold transition-colors w-fit"
        >
          <span>Review Verifications</span>
          <FaArrowRight className="text-xs" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                <Icon className="text-base" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{c.value}</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">{c.label}</div>
            </div>
          );
        })}
      </div>

      {/* 4-Role Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Users by Role</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {roleLabels.map((r) => (
            <div key={r.key} className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
              <div className="text-xs font-semibold text-slate-500">{r.label}</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">
                {stats?.roleCounts?.[r.key] ?? 0}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Auth Logs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-4">Recent Auth Activity</h2>
        {!stats?.recentLogs?.length ? (
          <p className="text-sm text-slate-400">No activity recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="pb-2.5 pr-4">Email</th>
                  <th className="pb-2.5 pr-4">Event</th>
                  <th className="pb-2.5 pr-4">Status</th>
                  <th className="pb-2.5">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">{log.email}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{log.eventType}</td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                          log.status === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500 text-xs">
                      {new Date(log.createdAt).toLocaleString()}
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
