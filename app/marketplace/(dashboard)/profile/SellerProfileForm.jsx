"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Country, State, City } from "country-state-city";
import { BadgeCheck, BriefcaseBusiness, Clock, Eye, Mail, Pencil, Phone, ShieldAlert, ShieldCheck, UserRound, X } from "lucide-react";
import {
  FaArrowRight,
  FaBriefcase,
  FaBuilding,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaEnvelope,
  FaExternalLinkAlt,
  FaFileAlt,
  FaGlobe,
  FaMapMarkerAlt,
  FaPhone,
  FaSave,
  FaShieldAlt,
  FaSpinner,
  FaUser,
} from "react-icons/fa";

const EMPTY_FORM = {
  // users
  firstName: "",
  lastName: "",
  phoneNumber: "",
  // seller_profiles
  licenseNumber: "",
  proofOfAuthorityUrl: "",
  additionalDocumentUrl: "",
  // company media (companies.logo_url / banner_url)
  companyLogoUrl: "",
  companyBannerUrl: "",
  // companies
  companyName: "",
  companyType: "",
  companyDescription: "",
  websiteUrl: "",
  linkedinUrl: "",
  country: "",
  stateRegion: "",
  city: "",
};

export function SellerProfileForm({
  activeSection = "profile",
  onSwitchSection,
  onProfileDataChange,
  onSavingChange,
  userMeta = {},
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [savedForm, setSavedForm] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [role, setRole] = useState("");
  const [accountType, setAccountType] = useState("company");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [showAdminPopup, setShowAdminPopup] = useState(false);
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
        const nextForm = {
          firstName: u.firstName || (u.name ? u.name.split(" ")[0] : ""),
          lastName: u.lastName || (u.name ? u.name.split(" ").slice(1).join(" ") : ""),
          phoneNumber: u.phoneNumber || "",
          licenseNumber: u.sellerProfile?.licenseNumber || "",
          proofOfAuthorityUrl: u.sellerProfile?.proofOfAuthorityUrl || "",
          additionalDocumentUrl: u.sellerProfile?.additionalDocumentUrl || "",
          companyLogoUrl: u.company?.logoUrl || "",
          companyBannerUrl: u.company?.bannerUrl || "",
          companyName: u.company?.name || u.companyName || "",
          companyType: u.company?.companyType || "",
          companyDescription: u.company?.description || "",
          websiteUrl: u.company?.websiteUrl || "",
          linkedinUrl: u.company?.linkedinUrl || "",
          country: u.company?.country || "",
          stateRegion: u.company?.stateRegion || "",
          city: u.company?.city || "",
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        onProfileDataChangeRef.current?.({
          user: u,
          form: nextForm,
        });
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
        <span>Loading your profile details...</span>
      </div>
    );
  }

  if (role !== "seller" && role !== "fund_raiser") {
    return null;
  }

  const isFundRaiser = role === "fund_raiser";
  const roleTitle = isFundRaiser ? "Fund Raiser" : "Seller";
  const isVerified = userMeta.verificationStatus === "verified";
  const isRejected =
    userMeta.verificationStatus === "rejected" ||
    userMeta.verificationStatus === "suspended";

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
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json.error || "Could not save profile.");
      }
      setSavedForm(form);
      setIsEditing(false);
      setShowAdminPopup(true);
      setFeedback({
        type: "success",
        text: `Your ${roleTitle.toLowerCase()} profile details have been saved.`,
      });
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

  const locationSummary = [form.city, form.stateRegion, form.country]
    .filter(Boolean)
    .join(", ");

  const checklist = [
    { label: "Email Address", done: Boolean(userMeta.email && userMeta.email !== "Not provided") },
    { label: "Phone Number", done: Boolean(userMeta.phone) },
    { label: "Company Name & Type", done: Boolean(form.companyName && form.companyType) },
    { label: "Company Location", done: Boolean(form.country) },
    { label: "License / Reg. Number", done: Boolean(form.licenseNumber) },
    { label: "Proof of Authority Doc", done: Boolean(form.proofOfAuthorityUrl) },
  ];

  const sectionMeta = {
    profile: {
      icon: FaBriefcase,
      title: `${roleTitle} Profile`,
      desc: "Manage your personal account identity, authority details, and quick overview.",
    },
    company: {
      icon: FaBuilding,
      title: "Company Profile",
      desc: "Update your brand visuals, business description, website, and office location.",
    },
    verification: {
      icon: FaShieldAlt,
      title: "Verification",
      desc: "Review your verification status and upload supporting authority documents.",
    },
  };

  const currentMeta = sectionMeta[activeSection] || sectionMeta.profile;
  const HeaderIcon = currentMeta.icon;

  const hasSubmittedDetails = Boolean(
    savedForm.companyType ||
      savedForm.companyDescription ||
      savedForm.websiteUrl ||
      savedForm.linkedinUrl ||
      savedForm.country ||
      savedForm.licenseNumber ||
      savedForm.proofOfAuthorityUrl
  );

  const editActionButtons = (
    <div className="flex items-center gap-2.5 shrink-0">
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
          <span>{hasSubmittedDetails ? "Edit Profile" : "Enter Your Company Details"}</span>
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
  );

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

          {/* TAB 1: SELLER PROFILE */}
          {activeSection === "profile" && (
            <>
              {/* Account Information */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <FaUser className="text-sm" />
                    </span>
                    <h4 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-900">
                      Account Information
                    </h4>
                  </div>
                  {editActionButtons}
                </div>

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
              </div>
            </>
          )}

          {/* TAB 2: COMPANY PROFILE */}
          {activeSection === "company" && (
            <>
              {/* Company Profile Photo: Logo & Banner */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <FaCloudUploadAlt className="text-sm" />
                    </span>
                    <h4 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-900">
                      Company Profile Photo &amp; Banner
                    </h4>
                  </div>
                  {editActionButtons}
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
                            !isEditing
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

              {/* Company Details */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FaBuilding className="text-sm" />
                  </span>
                  <h4 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-900">
                    Company Details
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Company Name</label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      placeholder="e.g. Acme Ventures Pvt Ltd"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Company Type</label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={form.companyType}
                      onChange={(e) => setForm({ ...form, companyType: e.target.value })}
                      placeholder="e.g. Private Limited, LLP, M&A Firm"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Company Description</label>
                  <textarea
                    rows={4}
                    disabled={!isEditing}
                    value={form.companyDescription}
                    onChange={(e) =>
                      setForm({ ...form, companyDescription: e.target.value })
                    }
                    placeholder="Briefly describe your company, business model, and track record..."
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Company Website URL</label>
                    <input
                      type="url"
                      disabled={!isEditing}
                      value={form.websiteUrl}
                      onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })}
                      placeholder="https://yourcompany.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>LinkedIn URL</label>
                    <input
                      type="url"
                      disabled={!isEditing}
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
                      disabled={!isEditing}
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
                      disabled={!isEditing || !selectedCountry || availableStates.length === 0}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          stateRegion: e.target.value,
                          city: "",
                        })
                      }
                      className={`${inputClass} disabled:opacity-60 disabled:cursor-not-allowed`}
                    >
                      <option value="">
                        {!selectedCountry
                          ? "Select Country first"
                          : availableStates.length === 0
                            ? "No states available"
                            : "Select State / Region"}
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
                      disabled={!isEditing || !selectedState || availableCities.length === 0}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className={`${inputClass} disabled:opacity-60 disabled:cursor-not-allowed`}
                    >
                      <option value="">
                        {!selectedState
                          ? "Select State first"
                          : availableCities.length === 0
                            ? "No cities available"
                            : "Select City"}
                      </option>
                      {availableCities.map((ct) => (
                        <option key={`${ct.name}-${ct.latitude}`} value={ct.name}>
                          {ct.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 3: VERIFICATION */}
          {activeSection === "verification" && (
            <>
              {/* Current Verification Status Card */}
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
                        ? "Your profile has been verified. Keep your authority documents up to date for seamless deal transactions."
                        : isRejected
                          ? "Please review your details and re-upload valid supporting documents for re-verification."
                          : "Complete the checklist below and upload your proof of authority document so our team can verify your account."}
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

              {/* Verification Checklist */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <FaCheckCircle className="text-sm" />
                    </span>
                    <h4 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-900">
                      Verification Checklist
                    </h4>
                  </div>
                  {editActionButtons}
                </div>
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

              {/* License / Registration Number */}
              <div className="border-t border-slate-100 pt-5">
                <div className="max-w-md">
                  <label className={labelClass}>License / Registration Number</label>
                  <input
                    type="text"
                    disabled={!isEditing}
                    value={form.licenseNumber}
                    onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                    placeholder="e.g. CIN / SEBI / Broker License No."
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Supporting Documents */}
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FaFileAlt className="text-sm" />
                  </span>
                  <h4 className="text-base sm:text-[18px] font-extrabold tracking-tight text-slate-900">
                    Verification Documents
                  </h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      docType: "proof_of_authority",
                      fieldKey: "proofOfAuthorityUrl",
                      label: "Proof of Authority",
                      hint: "Board resolution, mandate letter, or authorization copy (PDF, JPG, PNG, DOC, max 10MB).",
                    },
                    {
                      docType: "additional_document",
                      fieldKey: "additionalDocumentUrl",
                      label: "Additional Document",
                      hint: "Optional company registration, license copy, or supporting doc (max 10MB).",
                    },
                  ].map(({ docType, fieldKey, label, hint }) => {
                    const currentUrl = form[fieldKey];
                    const isUploading = uploadingDoc === docType;
                    return (
                      <div
                        key={docType}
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

                        <label
                          className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
                            isUploading || !isEditing
                              ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                              : "bg-white text-[#1471b8] border-[#1471b8]/40 hover:bg-sky-50 cursor-pointer"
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
                            disabled={isUploading || !isEditing}
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleDocUpload(f, docType, fieldKey, label);
                              e.target.value = "";
                            }}
                          />
                        </label>

                        {currentUrl &&
                          (() => {
                            const isImage =
                              /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(currentUrl) ||
                              currentUrl.startsWith("data:image/");
                            return (
                              <button
                                type="button"
                                onClick={() => setPreviewDoc({ url: currentUrl, label })}
                                className="group w-full text-left rounded-lg border border-emerald-200 bg-white hover:border-[#008f70]/50 overflow-hidden transition-all shadow-2xs cursor-pointer"
                              >
                                {isImage ? (
                                  <div className="relative h-28 w-full bg-slate-100 overflow-hidden">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={currentUrl}
                                      alt={label}
                                      className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                                    />
                                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-slate-800 shadow-xs">
                                        <Eye className="w-3.5 h-3.5 text-[#008f70]" />
                                        Click to Preview
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-emerald-50/70 group-hover:bg-teal-50/60 transition-colors">
                                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 truncate">
                                      <FaFileAlt className="text-[#008f70] shrink-0" />
                                      <span className="truncate">{label} Preview</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#008f70] shrink-0">
                                      <Eye className="w-3.5 h-3.5" />
                                      Preview
                                    </span>
                                  </div>
                                )}
                              </button>
                            );
                          })()}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </form>

      {showAdminPopup && (
        <div
          className="fixed inset-0 z-[130] bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowAdminPopup(false)}
        >
          <div
            className="bg-white w-full max-w-[420px] rounded-2xl border border-slate-200 shadow-2xl p-7 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] text-white flex items-center justify-center mx-auto mb-4 shadow-md">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 mb-2">
              Your details are under verification
            </h3>
            <p className="text-sm text-slate-500 leading-relaxed mb-6">
              Your details have been submitted successfully and are currently under verification by our admin team.
            </p>
            <button
              type="button"
              onClick={() => setShowAdminPopup(false)}
              className="w-full py-2.5 px-6 rounded-xl bg-gradient-to-r from-[#1471b8] via-[#1c9cb7] to-[#26c4b6] hover:opacity-95 text-white text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {previewDoc && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white w-full max-w-3xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
              <div className="flex items-center gap-2 min-w-0">
                <FaFileAlt className="text-[#008f70] shrink-0" />
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {previewDoc.label}
                </h4>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={previewDoc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008f70] hover:underline"
                >
                  <span>Open in new tab</span>
                  <FaExternalLinkAlt className="text-[10px]" />
                </a>
                <button
                  type="button"
                  aria-label="Close preview"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-100/70 flex-1 overflow-auto flex items-center justify-center">
              {/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(previewDoc.url) ||
              previewDoc.url.startsWith("data:image/") ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewDoc.url}
                  alt={previewDoc.label}
                  className="max-h-[72vh] w-auto rounded-lg object-contain shadow-sm"
                />
              ) : (
                <iframe
                  src={previewDoc.url}
                  title={previewDoc.label}
                  className="w-full h-[72vh] rounded-lg border border-slate-200 bg-white"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
