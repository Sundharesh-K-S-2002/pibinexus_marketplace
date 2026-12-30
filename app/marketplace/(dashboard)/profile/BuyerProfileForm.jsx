"use client";

import { useEffect, useState } from "react";
import {
  FaBriefcase,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaExternalLinkAlt,
  FaSave,
  FaSpinner,
  FaUser,
} from "react-icons/fa";

const INDUSTRY_OPTIONS = [
  "SaaS / Software",
  "FinTech",
  "AI / ML",
  "Healthcare",
  "E-Commerce",
  "Manufacturing",
  "Logistics",
  "Real Estate",
  "EdTech",
  "CleanTech / Energy",
  "Food & Beverage",
  "Consumer Goods",
];

const STAKE_OPTIONS = [
  "Majority (51%+)",
  "Full Acquisition (100%)",
  "Minority (<50%)",
  "Growth Equity",
  "Co-Investment",
];

const MANAGEMENT_OPTIONS = [
  "Owner Stays (Transition)",
  "Existing Management Stays",
  "Hands-On Operator",
  "Passive / Board Seat",
];

const FINANCING_OPTIONS = [
  "Cash / Personal Funds",
  "Family Office / Private Capital",
  "Bank / Debt Financing",
  "Seller Financing",
  "SBA / Government Loan",
  "Syndicate / Co-Investors",
];

const EMPTY_FORM = {
  buyerRole: "Individual",
  secId: "",
  aumStatementUrl: "",
  secRegistrationUrl: "",
  companyDescription: "",
  foundedYear: "",
  headquarters: "",
  capitalValue: "",
  teamSize: "",
  keyPartnersText: "",
  fundingSource: "",
  targetIndustries: [],
  revenueRange: "",
  ebitdaRange: "",
  equityRange: "",
  geography: "",
  ownershipStakeSought: [],
  businessTraitsWanted: "",
  managementPreference: [],
  financingMethods: [],
  timelineToCloseDays: "",
  dealBreakers: "",
};

function ChipMultiSelect({ label, options, selected, onToggle }) {
  return (
    <div>
      <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
        {label}
      </label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onToggle(opt)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#1f6fb2] to-[#2ec4b6] text-white border-transparent shadow-xs"
                  : "bg-white text-gray-700 border-gray-200 hover:border-[#1f6fb2]/50 hover:bg-blue-50/40"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function BuyerProfileForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [role, setRole] = useState("");
  const [accountType, setAccountType] = useState("individual");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);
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
        setAccountType(u.accountType || "individual");
        if (u.buyerProfile) {
          const bp = u.buyerProfile;
          setForm({
            buyerRole: bp.buyerRole || (u.accountType === "individual" ? "Individual" : "Company"),
            secId: bp.secId || "",
            aumStatementUrl: bp.aumStatementUrl || "",
            secRegistrationUrl: bp.secRegistrationUrl || "",
            companyDescription: bp.companyDescription || "",
            foundedYear: bp.foundedYear || "",
            headquarters: bp.headquarters || "",
            capitalValue: bp.capitalValue || "",
            teamSize: bp.teamSize || "",
            keyPartnersText: (bp.keyPartners || []).join(", "),
            fundingSource: bp.fundingSource || "",
            targetIndustries: bp.targetIndustries || [],
            revenueRange: bp.revenueRange || "",
            ebitdaRange: bp.ebitdaRange || "",
            equityRange: bp.equityRange || "",
            geography: bp.geography || "",
            ownershipStakeSought: bp.ownershipStakeSought || [],
            businessTraitsWanted: bp.businessTraitsWanted || "",
            managementPreference: bp.managementPreference || [],
            financingMethods: bp.financingMethods || [],
            timelineToCloseDays: bp.timelineToCloseDays ?? "",
            dealBreakers: bp.dealBreakers || "",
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
        Loading your profile preferences...
      </div>
    );
  }

  if (role !== "buyer" && role !== "fund_investor") {
    return null;
  }

  const isIndividual = accountType === "individual";
  const isInvestor = role === "fund_investor";
  const roleTitle = isInvestor ? "Fund Investor" : "Buyer";

  const toggleInArray = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleDocUpload = async (file, docType, fieldKey, label) => {
    if (!file) return;
    setFeedback({ type: "", text: "" });
    setUploadingDoc(docType);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("docType", docType);

      const res = await fetch("/api/user/upload-document", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || `Failed to upload ${label}.`);
      }

      setForm((prev) => ({ ...prev, [fieldKey]: json.url }));
      setFeedback({ type: "success", text: `${label} uploaded and saved successfully.` });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Document upload failed." });
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", text: "" });
    setSaving(true);
    try {
      const payload = {
        ...form,
        buyerRole: form.buyerRole || (isIndividual ? "Individual" : "Company"),
        keyPartners: form.keyPartnersText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        timelineToCloseDays:
          form.timelineToCloseDays === "" ? null : Number(form.timelineToCloseDays),
      };

      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Could not save profile.");
      }
      setFeedback({ type: "success", text: "Your profile details have been saved." });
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
            {isIndividual ? (
              <FaUser className="text-[#1f6fb2]" />
            ) : (
              <FaBriefcase className="text-[#1f6fb2]" />
            )}
            <span>
              {isIndividual
                ? `Individual ${roleTitle} Profile & Mandate`
                : `${roleTitle} Company Profile & Mandate`}
            </span>
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            {isIndividual
              ? "Complete your personal investment criteria so sellers can match and respond faster."
              : "Complete your firm's background and acquisition mandate for better deal matches."}
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#1f6fb2] border border-blue-100">
          {isIndividual ? "Individual" : "Company"}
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

      {/* Section 1: About & Financial Capacity */}
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold text-gray-900">
            {isIndividual ? "About You & Capital" : "Company Overview & Capital"}
          </h4>
          <p className="text-xs text-gray-500 mt-0.5">
            Helps sellers understand your background and confirm your buying readiness so you get faster responses.
          </p>
        </div>
        <div>
          <label className={labelClass}>
            {isIndividual ? "About / Investment Bio" : "Company Description"}
          </label>
          <textarea
            rows={3}
            value={form.companyDescription}
            onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
            placeholder={
              isIndividual
                ? "Share your background, experience, and what kind of businesses you're looking to buy or invest in..."
                : "Describe your firm's focus, track record, and investment thesis..."
            }
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              {isIndividual ? "Your Location" : "Headquarters"}
            </label>
            <input
              type="text"
              value={form.headquarters}
              onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
              placeholder="e.g. Chennai, India"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Capital Available</label>
            <input
              type="text"
              value={form.capitalValue}
              onChange={(e) => setForm({ ...form, capitalValue: e.target.value })}
              placeholder="e.g. $500K – $2M"
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Matches you with deals within your real buying budget.
            </p>
          </div>

          <div>
            <label className={labelClass}>Funding Source</label>
            <input
              type="text"
              value={form.fundingSource}
              onChange={(e) => setForm({ ...form, fundingSource: e.target.value })}
              placeholder="e.g. Personal savings, Private equity, Debt"
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Shows sellers whether your capital is ready or financing-backed.
            </p>
          </div>

          <div>
            <label className={labelClass}>Target Geography</label>
            <input
              type="text"
              value={form.geography}
              onChange={(e) => setForm({ ...form, geography: e.target.value })}
              placeholder="e.g. India, US, Global"
              className={inputClass}
            />
          </div>

          {!isIndividual && (
            <>
              <div>
                <label className={labelClass}>Founded Year</label>
                <input
                  type="text"
                  value={form.foundedYear}
                  onChange={(e) => setForm({ ...form, foundedYear: e.target.value })}
                  placeholder="e.g. 2018"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Team Size</label>
                <input
                  type="text"
                  value={form.teamSize}
                  onChange={(e) => setForm({ ...form, teamSize: e.target.value })}
                  placeholder="e.g. 10–50"
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Key Partners (comma separated)</label>
                <input
                  type="text"
                  value={form.keyPartnersText}
                  onChange={(e) => setForm({ ...form, keyPartnersText: e.target.value })}
                  placeholder="e.g. Arun Kumar, Priya S."
                  className={inputClass}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Section 2: Target Deal Criteria */}
      <div className="space-y-4 border-t border-gray-100 pt-5">
        <div>
          <h4 className="text-sm font-bold text-gray-900">Target Deal Criteria</h4>
          <p className="text-xs text-gray-500 mt-0.5">
            Used to recommend matching deals, send relevant alerts, and pre-fill your access requests so sellers can quickly confirm fit.
          </p>
        </div>

        <ChipMultiSelect
          label="Target Industries"
          options={INDUSTRY_OPTIONS}
          selected={form.targetIndustries}
          onToggle={(v) => toggleInArray("targetIndustries", v)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className={labelClass}>Revenue Range</label>
            <input
              type="text"
              value={form.revenueRange}
              onChange={(e) => setForm({ ...form, revenueRange: e.target.value })}
              placeholder="e.g. $1M – $10M"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>EBITDA Range</label>
            <input
              type="text"
              value={form.ebitdaRange}
              onChange={(e) => setForm({ ...form, ebitdaRange: e.target.value })}
              placeholder="e.g. $200K – $2M"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Equity Range</label>
            <input
              type="text"
              value={form.equityRange}
              onChange={(e) => setForm({ ...form, equityRange: e.target.value })}
              placeholder="e.g. 20% – 100%"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Timeline to Close (Days)</label>
            <input
              type="number"
              min={0}
              max={3650}
              value={form.timelineToCloseDays}
              onChange={(e) => setForm({ ...form, timelineToCloseDays: e.target.value })}
              placeholder="e.g. 60"
              className={inputClass}
            />
          </div>
        </div>

        <ChipMultiSelect
          label="Ownership Stake Sought"
          options={STAKE_OPTIONS}
          selected={form.ownershipStakeSought}
          onToggle={(v) => toggleInArray("ownershipStakeSought", v)}
        />

        <ChipMultiSelect
          label="Management Preference"
          options={MANAGEMENT_OPTIONS}
          selected={form.managementPreference}
          onToggle={(v) => toggleInArray("managementPreference", v)}
        />

        <ChipMultiSelect
          label="Financing Methods"
          options={FINANCING_OPTIONS}
          selected={form.financingMethods}
          onToggle={(v) => toggleInArray("financingMethods", v)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Business Traits Wanted</label>
            <textarea
              rows={2}
              value={form.businessTraitsWanted}
              onChange={(e) => setForm({ ...form, businessTraitsWanted: e.target.value })}
              placeholder="e.g. Recurring revenue, low churn, profitable..."
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Highlights the strengths you prioritize when matching deals.
            </p>
          </div>
          <div>
            <label className={labelClass}>Deal Breakers</label>
            <textarea
              rows={2}
              value={form.dealBreakers}
              onChange={(e) => setForm({ ...form, dealBreakers: e.target.value })}
              placeholder="e.g. Heavy debt, pending litigation, declining revenue..."
              className={inputClass}
            />
            <p className="text-[11px] text-gray-400 mt-1">
              Helps filter out mismatched deals so you save time.
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Company-Only Verification / Regulatory Details */}
      {!isIndividual && (
        <div className="space-y-4 border-t border-gray-100 pt-5">
          <div>
            <h4 className="text-sm font-bold text-gray-900">
              Company Verification &amp; Proof of Funds (Optional)
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Boosts seller trust when you request access to confidential deal documents.
            </p>
          </div>
          <div>
            <label className={labelClass}>SEC / Regulatory ID</label>
            <input
              type="text"
              value={form.secId}
              onChange={(e) => setForm({ ...form, secId: e.target.value })}
              placeholder="Optional ID"
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                docType: "aum_statement",
                fieldKey: "aumStatementUrl",
                label: "AUM Statement",
                hint: "Upload AUM / Proof of Funds statement (PDF, JPG, PNG, DOC, max 10MB).",
              },
              {
                docType: "sec_registration",
                fieldKey: "secRegistrationUrl",
                label: "SEC Registration",
                hint: "Upload regulatory registration certificate (max 10MB).",
              },
            ].map(({ docType, fieldKey, label, hint }) => {
              const currentUrl = form[fieldKey];
              const isUploading = uploadingDoc === docType;
              return (
                <div
                  key={docType}
                  className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      {label}
                    </p>
                    <p className="text-[11px] text-gray-400 leading-snug">{hint}</p>
                  </div>

                  {currentUrl && (
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                      <span className="inline-flex items-center gap-1.5 font-semibold truncate">
                        <FaCheckCircle className="text-emerald-600 shrink-0" />
                        Uploaded
                      </span>
                      <a
                        href={currentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[#1f6fb2] hover:underline shrink-0"
                      >
                        <span>View</span>
                        <FaExternalLinkAlt className="text-[10px]" />
                      </a>
                    </div>
                  )}

                  <label
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      isUploading
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : "bg-white text-[#1f6fb2] border-[#1f6fb2]/40 hover:bg-blue-50"
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <FaSpinner className="animate-spin text-xs" />
                        <span>Uploading...</span>
                      </>
                    ) : (
                      <>
                        <FaCloudUploadAlt className="text-sm" />
                        <span>{currentUrl ? "Replace Document" : "Upload Document"}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                      disabled={isUploading}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleDocUpload(f, docType, fieldKey, label);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
