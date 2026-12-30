"use client";

import { useEffect, useState } from "react";
import { FaBriefcase, FaCheckCircle, FaFileAlt, FaSave } from "react-icons/fa";

const SELLER_ROLE_OPTIONS = [
  "Business Owner / Founder",
  "M&A Advisor / Broker",
  "Investment Banker",
  "CFO / Authorized Representative",
  "Fund Raiser",
];

const EMPTY_FORM = {
  sellerRole: "",
  licenseNumber: "",
  proofOfAuthorityUrl: "",
  additionalDocumentUrl: "",
};

export function SellerProfileForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/user/profile", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        const u = json.data;
        if (!active || !u) return;
        setRole(u.role || "");
        if (u.sellerProfile) {
          const sp = u.sellerProfile;
          setForm({
            sellerRole: sp.sellerRole || "",
            licenseNumber: sp.licenseNumber || "",
            proofOfAuthorityUrl: sp.proofOfAuthorityUrl || "",
            additionalDocumentUrl: sp.additionalDocumentUrl || "",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 text-sm text-gray-500">
        Loading your seller profile details...
      </div>
    );
  }

  if (role !== "seller" && role !== "fund_raiser") {
    return null;
  }

  const isFundRaiser = role === "fund_raiser";
  const roleTitle = isFundRaiser ? "Fund Raiser" : "Seller";

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Could not save profile.");
      }
      setFeedback({ type: "success", text: `Your ${roleTitle.toLowerCase()} profile details have been saved.` });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to save profile." });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-2.5 text-sm text-gray-900 rounded-xl border border-gray-200 bg-gray-50/70 focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all";
  const labelClass = "block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5";

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-gray-200/80 p-5 sm:p-6 md:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
        <div>
          <h3 className="text-base md:text-lg font-bold text-gray-900 flex items-center gap-2">
            <FaBriefcase className="text-[#1f6fb2]" />
            <span>{roleTitle} Profile &amp; Authority Details</span>
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Provide your role, license number, and supporting verification documents to build buyer trust.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#1f6fb2] border border-blue-100">
          {roleTitle}
        </span>
      </div>

      {feedback.text && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {feedback.type === "success" && <FaCheckCircle className="shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Role & License */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>{roleTitle} Role</label>
          <select
            value={form.sellerRole}
            onChange={(e) => setForm({ ...form, sellerRole: e.target.value })}
            className={inputClass}
          >
            <option value="">Select your role</option>
            {SELLER_ROLE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>License / Registration Number</label>
          <input
            type="text"
            value={form.licenseNumber}
            onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
            placeholder="e.g. CIN / SEBI / Broker License No."
            className={inputClass}
          />
        </div>
      </div>

      {/* Supporting Documents */}
      <div className="space-y-4 border-t border-gray-100 pt-5">
        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <FaFileAlt className="text-[#1f6fb2] text-xs" />
          <span>Verification Documents</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Proof of Authority URL</label>
            <input
              type="url"
              value={form.proofOfAuthorityUrl}
              onChange={(e) => setForm({ ...form, proofOfAuthorityUrl: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Board resolution, mandate letter, or authorization document link.
            </p>
          </div>
          <div>
            <label className={labelClass}>Additional Document URL</label>
            <input
              type="url"
              value={form.additionalDocumentUrl}
              onChange={(e) => setForm({ ...form, additionalDocumentUrl: e.target.value })}
              placeholder="https://..."
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Optional company registration, license copy, or supporting doc.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2 border-t border-gray-100">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#1f6fb2] to-[#2ec4b6] hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <FaSave className="text-xs" />
          <span>{saving ? "Saving..." : "Save Profile Details"}</span>
        </button>
      </div>
    </form>
  );
}
