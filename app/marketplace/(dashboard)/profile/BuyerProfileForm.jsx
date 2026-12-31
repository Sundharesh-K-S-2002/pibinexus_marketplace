"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Country, State, City } from "country-state-city";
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
  // users
  firstName: "",
  lastName: "",
  phoneNumber: "",
  // shared companies table (for company accounts only)
  companyName: "",
  companyType: "",
  companyLogoUrl: "",
  companyBannerUrl: "",
  websiteUrl: "",
  linkedinUrl: "",
  country: "",
  stateRegion: "",
  city: "",
  // buyer_investor_company_profiles (company accounts only)
  buyerRole: "Individual",
  secId: "",
  aumStatementUrl: "",
  secRegistrationUrl: "",
  foundedYear: "",
  teamSize: "",
  keyPartnersText: "",
  // investment_mandates (individual & company)
  companyDescription: "",
  headquarters: "",
  capitalAvailable: "",
  fundingSource: "",
  targetGeography: "",
  targetIndustries: [],
  revenueRange: "",
  ebitdaRange: "",
  equityRange: "",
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
        const mandate = u.investmentMandate || u.buyerProfile || {};
        const isComp = u.accountType === "company";
        const nextForm = {
          firstName: u.firstName || (u.name ? u.name.split(" ")[0] : ""),
          lastName: u.lastName || (u.name ? u.name.split(" ").slice(1).join(" ") : ""),
          phoneNumber: u.phoneNumber || "",
          companyName: u.company?.name || u.companyName || "",
          companyType: u.company?.companyType || "",
          companyLogoUrl: u.company?.logoUrl || "",
          companyBannerUrl: u.company?.bannerUrl || "",
          websiteUrl: u.company?.websiteUrl || "",
          linkedinUrl: u.company?.linkedinUrl || "",
          country: u.company?.country || "",
          stateRegion: u.company?.stateRegion || "",
          city: u.company?.city || "",
          buyerRole: mandate.buyerRole || (isComp ? "Company" : "Individual"),
          secId: mandate.secId || "",
          aumStatementUrl: mandate.aumStatementUrl || "",
          secRegistrationUrl: mandate.secRegistrationUrl || "",
          companyDescription:
            (isComp
              ? u.company?.description
              : u.individualProfile?.bio || mandate.companyDescription) || "",
          foundedYear: mandate.foundedYear || "",
          headquarters:
            (isComp
              ? u.headquarters
              : u.individualProfile?.location || mandate.headquarters) || "",
          capitalAvailable: mandate.capitalAvailable ?? mandate.capitalValue ?? "",
          teamSize: mandate.teamSize || "",
          keyPartnersText: (mandate.keyPartners || []).join(", "),
          fundingSource: mandate.fundingSource || "",
          targetGeography: mandate.targetGeography ?? mandate.geography ?? "",
          targetIndustries: mandate.targetIndustries || [],
          revenueRange: mandate.revenueRange || "",
          ebitdaRange: mandate.ebitdaRange || "",
          equityRange: mandate.equityRange || "",
          ownershipStakeSought: mandate.ownershipStakeSought || [],
          businessTraitsWanted: mandate.businessTraitsWanted || "",
          managementPreference: mandate.managementPreference || [],
          financingMethods: mandate.financingMethods || [],
          timelineToCloseDays: mandate.timelineToCloseDays ?? "",
          dealBreakers: mandate.dealBreakers || "",
        };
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

  const allCountries = useMemo(() => Country.getAllCountries(), []);
  const selectedCountry = useMemo(
    () => allCountries.find((c) => c.name === form.country),
    [allCountries, form.country]
  );
  const availableStates = useMemo(
    () => (selectedCountry ? State.getStatesOfCountry(selectedCountry.isoCode) : []),
    [selectedCountry]
  );
  const selectedState = useMemo(
    () => availableStates.find((s) => s.name === form.stateRegion),
    [availableStates, form.stateRegion]
  );
  const availableCities = useMemo(
    () =>
      selectedCountry && selectedState
        ? City.getCitiesOfState(selectedCountry.isoCode, selectedState.isoCode)
        : [],
    [selectedCountry, selectedState]
  );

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

  const handleCompanyImageSelect = async (file, docType, fieldKey, label) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "error", text: `Please select a valid image file for ${label}.` });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: "error", text: `${label} must be under 5 MB.` });
      return;
    }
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
      setSavedForm((prev) => ({ ...prev, [fieldKey]: json.url }));
      window.dispatchEvent(
        new CustomEvent("company-media-updated", { detail: { [fieldKey]: json.url } })
      );
      setFeedback({ type: "success", text: `${label} uploaded and saved.` });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || `Failed to upload ${label}.` });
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
      onProfileDataChangeRef.current?.({
        user: {
          firstName: form.firstName,
          lastName: form.lastName,
          name: [form.firstName, form.lastName].filter(Boolean).join(" ").trim(),
          phoneNumber: form.phoneNumber,
        },
        form,
        saved: true,
      });
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Failed to save profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setForm(savedForm);
    window.dispatchEvent(
      new CustomEvent("company-media-updated", {
        detail: {
          companyLogoUrl: savedForm.companyLogoUrl,
          companyBannerUrl: savedForm.companyBannerUrl,
        },
      })
    );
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
    { label: "Phone Number", done: Boolean(form.phoneNumber || userMeta.phone) },
    { label: "Capital & Funding Source", done: Boolean(form.capitalAvailable && form.fundingSource) },
    { label: "Target Industries", done: form.targetIndustries.length > 0 },
    { label: "Target Geography", done: Boolean(form.targetGeography) },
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
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      First Name
                    </p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                        placeholder="First name"
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-[15px] sm:text-base font-semibold text-slate-900">
                        {form.firstName || userMeta.name?.split(" ")[0] || "Not provided"}
                      </p>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0">
                  <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-[#008f70] border border-emerald-100 flex items-center justify-center shrink-0">
                    <UserRound className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Last Name
                    </p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                        placeholder="Last name"
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-[15px] sm:text-base font-semibold text-slate-900">
                        {form.lastName || "Not provided"}
                      </p>
                    )}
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
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-5 py-4 flex items-center gap-4 min-w-0 sm:col-span-2">
                  <span className="w-11 h-11 rounded-2xl bg-sky-50 text-[#1471b8] border border-sky-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" strokeWidth={1.85} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">
                      Phone Number
                    </p>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={form.phoneNumber}
                        onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                        placeholder="Phone number"
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-[15px] sm:text-base font-semibold text-slate-900">
                        {form.phoneNumber || userMeta.phone || "Not provided"}
                      </p>
                    )}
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
            <div className="space-y-6">
              {!isIndividual && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Company Logo &amp; Banner
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Brand visuals displayed across your firm profile.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        key: "company_logo",
                        fieldKey: "companyLogoUrl",
                        label: "Company Logo",
                        hint: "Square PNG, JPG, or WEBP (recommended 400x400, max 5MB).",
                        previewClass:
                          "w-16 h-16 rounded-full object-cover border border-gray-200 bg-white",
                      },
                      {
                        key: "company_banner",
                        fieldKey: "companyBannerUrl",
                        label: "Company Banner",
                        hint: "Wide PNG, JPG, or WEBP (recommended 1200x360, max 5MB).",
                        previewClass:
                          "w-full h-16 rounded-xl object-cover border border-gray-200 bg-white",
                      },
                    ].map(({ key, fieldKey, label, hint, previewClass }) => {
                      const imgUrl = form[fieldKey];
                      return (
                        <div
                          key={key}
                          className={`rounded-xl border border-dashed p-4 flex flex-col justify-between gap-3 transition-all duration-200 ${
                            isEditing
                              ? "border-[#1471b8]/55 bg-sky-50/45 shadow-[0_1px_6px_rgba(20,113,184,0.06)]"
                              : "border-slate-200 bg-slate-50/60"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                              {label}
                            </p>
                            <p className="text-[11px] text-gray-400 leading-snug">{hint}</p>
                          </div>

                          {imgUrl && (
                            <div className="flex items-center justify-between gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={imgUrl} alt={label} className={previewClass} />
                              {isEditing && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setForm((prev) => ({ ...prev, [fieldKey]: "" }));
                                    window.dispatchEvent(
                                      new CustomEvent("company-media-updated", {
                                        detail: { [fieldKey]: "" },
                                      })
                                    );
                                  }}
                                  className="text-xs font-semibold text-red-600 hover:text-red-700 shrink-0 cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          )}

                          <label
                            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-gray-700 transition-colors shadow-xs ${
                              !isEditing || uploadingDoc === key
                                ? "opacity-60 cursor-not-allowed"
                                : "hover:bg-gray-50 cursor-pointer"
                            }`}
                          >
                            {uploadingDoc === key ? (
                              <FaSpinner className="animate-spin text-[#1471b8]" />
                            ) : (
                              <FaCloudUploadAlt className="text-[#1471b8]" />
                            )}
                            <span>
                              {uploadingDoc === key
                                ? "Uploading..."
                                : imgUrl
                                  ? `Change ${label}`
                                  : `Upload ${label}`}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              disabled={!isEditing || uploadingDoc === key}
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = "";
                                handleCompanyImageSelect(file, key, fieldKey, label);
                              }}
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {isIndividual ? "About You & Capital" : "Company Overview & Capital"}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Helps sellers understand your background and confirm your buying readiness.
                  </p>
                </div>

                {!isIndividual && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Company Name</label>
                      <input
                        type="text"
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        placeholder="e.g. Horizon Capital Partners"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Company Type</label>
                      <input
                        type="text"
                        value={form.companyType}
                        onChange={(e) => setForm({ ...form, companyType: e.target.value })}
                        placeholder="e.g. Private Equity, Family Office, Corp Dev"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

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

                {!isIndividual && (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Company Website URL</label>
                        <input
                          type="url"
                          value={form.websiteUrl}
                          onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                          placeholder="https://example.com"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>LinkedIn URL</label>
                        <input
                          type="url"
                          value={form.linkedinUrl}
                          onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                          placeholder="https://linkedin.com/company/..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={labelClass}>Country</label>
                        <select
                          value={form.country}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              country: e.target.value,
                              stateRegion: "",
                              city: "",
                            })
                          }
                          className={inputClass}
                        >
                          <option value="">Select Country</option>
                          {allCountries.map((c) => (
                            <option key={c.isoCode} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>State / Region</label>
                        <select
                          value={form.stateRegion}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              stateRegion: e.target.value,
                              city: "",
                            })
                          }
                          disabled={!isEditing || !availableStates.length}
                          className={inputClass}
                        >
                          <option value="">
                            {form.country ? "Select State" : "Select Country first"}
                          </option>
                          {availableStates.map((s) => (
                            <option key={s.isoCode} value={s.name}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className={labelClass}>City</label>
                        <select
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                          disabled={!isEditing || !availableCities.length}
                          className={inputClass}
                        >
                          <option value="">
                            {form.stateRegion ? "Select City" : "Select State first"}
                          </option>
                          {availableCities.map((c) => (
                            <option key={c.name} value={c.name}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {isIndividual && (
                    <div>
                      <label className={labelClass}>Your Location</label>
                      <input
                        type="text"
                        value={form.headquarters}
                        onChange={(e) => setForm({ ...form, headquarters: e.target.value })}
                        placeholder="e.g. Chennai, India"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Capital Available</label>
                    <input
                      type="text"
                      value={form.capitalAvailable}
                      onChange={(e) =>
                        setForm({ ...form, capitalAvailable: e.target.value })
                      }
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

                  <div className={isIndividual ? "" : "sm:col-span-2"}>
                    <label className={labelClass}>Target Geography</label>
                    <input
                      type="text"
                      value={form.targetGeography}
                      onChange={(e) =>
                        setForm({ ...form, targetGeography: e.target.value })
                      }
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
