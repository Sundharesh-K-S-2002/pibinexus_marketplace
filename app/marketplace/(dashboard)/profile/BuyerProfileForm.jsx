"use client";

import { useEffect, useRef, useState } from "react";
import { BadgeCheck, BriefcaseBusiness, Clock, Mail, Pencil, Phone, ShieldAlert, UserRound, X } from "lucide-react";
import {
  FaBriefcase,
  FaBuilding,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaEnvelope,
  FaExternalLinkAlt,
  FaPhone,
  FaSave,
  FaShieldAlt,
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
                  ? "bg-gradient-to-r from-[#1f6fb2] to-[#008f70] text-white border-transparent shadow-xs"
                  : "bg-white text-gray-700 border-gray-200 hover:border-[#008f70]/50 hover:bg-teal-50/40"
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

export function BuyerProfileForm({
  activeSection = "profile",
  onProfileDataChange,
  onSavingChange,
  userMeta = {},
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [savedForm, setSavedForm] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [role, setRole] = useState("");
  const [accountType, setAccountType] = useState("individual");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const onProfileDataChangeRef = useRef(onProfileDataChange);
  const onSavingChangeRef = useRef(onSavingChange);

  useEffect(() => {
    onProfileDataChangeRef.current = onProfileDataChange;
    onSavingChangeRef.current = onSavingChange;
  });

  useEffect(() => {
    onSavingChangeRef.current?.(saving);
  }, [saving]);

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
        const nextForm = u.buyerProfile
          ? {
              buyerRole:
                u.buyerProfile.buyerRole ||
                (u.accountType === "individual" ? "Individual" : "Company"),
              secId: u.buyerProfile.secId || "",
              aumStatementUrl: u.buyerProfile.aumStatementUrl || "",
              secRegistrationUrl: u.buyerProfile.secRegistrationUrl || "",
              companyDescription: u.buyerProfile.companyDescription || "",
              foundedYear: u.buyerProfile.foundedYear || "",
              headquarters: u.buyerProfile.headquarters || "",
              capitalValue: u.buyerProfile.capitalValue || "",
              teamSize: u.buyerProfile.teamSize || "",
              keyPartnersText: (u.buyerProfile.keyPartners || []).join(", "),
              fundingSource: u.buyerProfile.fundingSource || "",
              targetIndustries: u.buyerProfile.targetIndustries || [],
              revenueRange: u.buyerProfile.revenueRange || "",
              ebitdaRange: u.buyerProfile.ebitdaRange || "",
              equityRange: u.buyerProfile.equityRange || "",
              geography: u.buyerProfile.geography || "",
              ownershipStakeSought: u.buyerProfile.ownershipStakeSought || [],
              businessTraitsWanted: u.buyerProfile.businessTraitsWanted || "",
              managementPreference: u.buyerProfile.managementPreference || [],
              financingMethods: u.buyerProfile.financingMethods || [],
              timelineToCloseDays: u.buyerProfile.timelineToCloseDays ?? "",
              dealBreakers: u.buyerProfile.dealBreakers || "",
            }
          : EMPTY_FORM;
        setForm(nextForm);
        setSavedForm(nextForm);
        onProfileDataChangeRef.current?.({ user: u, form: nextForm });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    onProfileDataChangeRef.current?.({ form });
  }, [form, loading]);

  if (loading) {
    return (
      <div className="p-8 text-sm text-slate-500 flex items-center gap-3">
        <FaSpinner className="animate-spin text-[#008f70]" />
        <span>Loading your profile preferences...</span>
      </div>
    );
  }

  if (role !== "buyer" && role !== "fund_investor") {
    return null;
  }

  const isIndividual = accountType === "individual";
  const isInvestor = role === "fund_investor";
  const roleTitle = isInvestor ? "Fund Investor" : "Buyer";
  const isVerified = userMeta.verificationStatus === "verified";
  const isRejected =
    userMeta.verificationStatus === "rejected" ||
    userMeta.verificationStatus === "suspended";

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
      setSavedForm(form);
      setIsEditing(false);
      setFeedback({ type: "success", text: "Your profile details have been saved." });
      onProfileDataChangeRef.current?.({ form, saved: true });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to save profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setForm(savedForm);
    setIsEditing(false);
    setFeedback({ type: "", text: "" });
  };

  const inputClass =
    "w-full px-4 py-3 text-[15px] text-slate-900 rounded-xl border border-[#1471b8]/45 bg-white shadow-[0_1px_4px_rgba(20,113,184,0.08)] focus:border-[#1471b8] focus:ring-4 focus:ring-[#1471b8]/15 outline-none transition-all duration-200 disabled:bg-slate-50/80 disabled:text-slate-600 disabled:border-slate-200/80 disabled:shadow-none disabled:cursor-default";
  const labelClass = `block text-xs sm:text-[13px] font-bold uppercase tracking-wider mb-2 transition-colors duration-200 ${
    isEditing ? "text-[#0b62a4]" : "text-slate-500"
  }`;

  const checklist = [
    { label: "Email Address", done: Boolean(userMeta.email && userMeta.email !== "Not provided") },
    { label: "Phone Number", done: Boolean(userMeta.phone) },
    { label: "Capital & Funding Source", done: Boolean(form.capitalValue && form.fundingSource) },
    { label: "Target Industries", done: form.targetIndustries.length > 0 },
    { label: "Target Geography", done: Boolean(form.geography) },
    ...(!isIndividual
      ? [{ label: "Regulatory / Proof of Funds", done: Boolean(form.secId || form.aumStatementUrl || form.secRegistrationUrl) }]
      : []),
  ];

  const sectionMeta = {
    profile: {
      icon: isIndividual ? FaUser : FaBriefcase,
      title: `${roleTitle} Profile`,
      desc: isIndividual
        ? "Manage your account info and target acquisition criteria."
        : "Manage your account info and acquisition mandate.",
    },
    company: {
      icon: FaBuilding,
      title: isIndividual ? "About & Capital" : "Company Profile",
      desc: isIndividual
        ? "Share your background, location, and buying capital readiness."
        : "Complete your firm's background, capital, and key partner details.",
    },
    verification: {
      icon: FaShieldAlt,
      title: "Verification",
      desc: "Track your verification checklist and regulatory proof of funds.",
    },
  };

  const currentMeta = sectionMeta[activeSection] || sectionMeta.profile;
  const HeaderIcon = currentMeta.icon;

  return (
    <div className="flex flex-col">
      <form
        id="active-profile-form"
        onSubmit={handleSave}
        className={`transition-colors duration-300 ${
          isEditing
            ? "bg-gradient-to-b from-sky-50/60 via-white to-teal-50/25 ring-2 ring-inset ring-[#1471b8]/25"
            : "bg-white"
        }`}
      >
        <div className="px-6 sm:px-10 lg:px-14 py-6 sm:py-8 space-y-6">
          {isEditing && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#1471b8]/30 bg-gradient-to-r from-[#1471b8]/10 via-[#1c9cb7]/10 to-[#26c4b6]/10">
              <div className="flex items-center gap-3">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1471b8] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#1471b8]" />
                </span>
                <p className="text-sm font-semibold text-[#0b4f82]">
                  Edit Mode Active{" "}
                  <span className="font-normal text-slate-600">
                    — Update your details below and click <strong className="font-semibold text-[#0b4f82]">Save Changes</strong>.
                  </span>
                </p>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white text-[#1471b8] border border-[#1471b8]/25">
                Editing
              </span>
            </div>
          )}

          {/* Edit / Cancel + Save Action Bar */}
          <div className="flex items-center justify-end gap-2.5">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => {
                  setFeedback({ type: "", text: "" });
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
                >
                  {saving ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FaSave />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </>
            )}
          </div>

          {feedback.text && (
            <div
              className={`flex items-center justify-between gap-2 px-4 py-3 rounded-xl text-sm font-medium border ${
                feedback.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              <span className="flex items-center gap-2">
                {feedback.type === "success" && <FaCheckCircle className="shrink-0" />}
                <span>{feedback.text}</span>
              </span>
              <button
                type="button"
                onClick={() => setFeedback({ type: "", text: "" })}
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <fieldset disabled={!isEditing} className="contents">
          {/* TAB 1: BUYER PROFILE (Account Info + Target Deal Criteria) */}
          {activeSection === "profile" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#008f70] border border-emerald-100 flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Full Name
                    </p>
                    <p className="text-[15px] sm:text-base font-semibold text-slate-900">
                      {userMeta.name || "Not provided"}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-teal-50 text-[#008f70] border border-teal-100 flex items-center justify-center shrink-0">
                    <BriefcaseBusiness className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Account Type
                    </p>
                    <p className="text-[15px] sm:text-base font-semibold text-slate-900 capitalize">
                      {accountType} &middot; {roleTitle}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-cyan-50 text-[#0e86a8] border border-cyan-100 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Primary Email
                    </p>
                    <p className="text-[15px] sm:text-base font-semibold text-slate-900 break-all sm:break-normal">
                      {userMeta.email || "Not provided"}
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-sky-50 text-[#1471b8] border border-sky-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Phone Number
                    </p>
                    <p className="text-[15px] sm:text-base font-semibold text-slate-900">
                      {userMeta.phone || "Not provided"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Target Deal Criteria */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Target Deal Criteria</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Used to match deals, send relevant alerts, and pre-fill access requests.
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
                      onChange={(e) =>
                        setForm({ ...form, timelineToCloseDays: e.target.value })
                      }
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
                      onChange={(e) =>
                        setForm({ ...form, businessTraitsWanted: e.target.value })
                      }
                      placeholder="e.g. Recurring revenue, low churn, profitable..."
                      className={inputClass}
                    />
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
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: COMPANY PROFILE / ABOUT & CAPITAL */}
          {activeSection === "company" && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  {isIndividual ? "About You & Capital" : "Company Overview & Capital"}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Helps sellers understand your background and confirm your buying readiness.
                </p>
              </div>
              <div>
                <label className={labelClass}>
                  {isIndividual ? "About / Investment Bio" : "Company Description"}
                </label>
                <textarea
                  rows={4}
                  value={form.companyDescription}
                  onChange={(e) =>
                    setForm({ ...form, companyDescription: e.target.value })
                  }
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
                        onChange={(e) =>
                          setForm({ ...form, keyPartnersText: e.target.value })
                        }
                        placeholder="e.g. Arun Kumar, Priya S."
                        className={inputClass}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: VERIFICATION */}
          {activeSection === "verification" && (
            <>
              <div
                className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  isVerified
                    ? "bg-emerald-50/70 border-emerald-200"
                    : isRejected
                      ? "bg-red-50/70 border-red-200"
                      : "bg-amber-50/70 border-amber-200"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      isVerified
                        ? "bg-emerald-100 text-emerald-700"
                        : isRejected
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {isVerified ? (
                      <BadgeCheck className="w-6 h-6" />
                    ) : isRejected ? (
                      <ShieldAlert className="w-6 h-6" />
                    ) : (
                      <Clock className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <p
                      className={`text-sm font-bold ${
                        isVerified
                          ? "text-emerald-900"
                          : isRejected
                            ? "text-red-900"
                            : "text-amber-900"
                      }`}
                    >
                      {isVerified
                        ? "Account Verified"
                        : isRejected
                          ? "Verification Needs Attention"
                          : "Verification Pending"}
                    </p>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        isVerified
                          ? "text-emerald-700"
                          : isRejected
                            ? "text-red-700"
                            : "text-amber-700"
                      }`}
                    >
                      {isVerified
                        ? "Your account is verified and ready to request access to confidential teasers."
                        : "Complete your profile details below to build trust and speed up seller approvals."}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                    isVerified
                      ? "bg-white text-emerald-700 border-emerald-200"
                      : isRejected
                        ? "bg-white text-red-700 border-red-200"
                        : "bg-white text-amber-700 border-amber-200"
                  }`}
                >
                  {isVerified ? "Verified" : isRejected ? "Action Needed" : "Pending"}
                </span>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900">Verification Checklist</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {checklist.map((item) => (
                    <div
                      key={item.label}
                      className={`rounded-xl border px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-semibold ${
                        item.done
                          ? "bg-emerald-50/50 border-emerald-200/80 text-emerald-800"
                          : "bg-slate-50/70 border-slate-200/80 text-slate-500"
                      }`}
                    >
                      <FaCheckCircle
                        className={`shrink-0 ${
                          item.done ? "text-emerald-600" : "text-slate-300"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {!isIndividual ? (
                <div className="space-y-4 border-t border-slate-100 pt-5">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Company Verification &amp; Proof of Funds (Optional)
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Boosts seller trust when you request access to confidential deal documents.
                    </p>
                  </div>
                  <div className="max-w-md">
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
                                className="inline-flex items-center gap-1 font-semibold text-[#008f70] hover:underline shrink-0"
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
                                : "bg-white text-[#008f70] border-[#008f70]/40 hover:bg-teal-50"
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
                                <span>
                                  {currentUrl ? "Replace Document" : "Upload Document"}
                                </span>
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
              ) : (
                <div className="border-t border-slate-100 pt-5">
                  <p className="text-xs text-slate-500">
                    Individual accounts do not require company regulatory certificates. Keeping your email, phone, and investment mandate complete is enough for seller review.
                  </p>
                </div>
              )}
            </>
          )}
          </fieldset>
        </div>
      </form>
    </div>
  );
}
