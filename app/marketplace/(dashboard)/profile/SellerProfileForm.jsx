"use client";

import { useEffect, useMemo, useState } from "react";
import { Country, State, City } from "country-state-city";
import { Eye, X } from "lucide-react";
import {
  FaBriefcase,
  FaBuilding,
  FaCheckCircle,
  FaCloudUploadAlt,
  FaExternalLinkAlt,
  FaFileAlt,
  FaSpinner,
} from "react-icons/fa";

const EMPTY_FORM = {
  // seller_profiles
  licenseNumber: "",
  proofOfAuthorityUrl: "",
  additionalDocumentUrl: "",
  // company media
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

export function SellerProfileForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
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
        setForm({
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
        });
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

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

  const handleCompanyImageSelect = (file, fieldKey, label) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "error", text: `Please select a valid image file for ${label}.` });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: "error", text: `${label} must be under 5 MB.` });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      setForm((prev) => ({ ...prev, [fieldKey]: dataUrl }));
      window.dispatchEvent(
        new CustomEvent("company-media-updated", { detail: { [fieldKey]: dataUrl } })
      );
      setFeedback({ type: "success", text: `${label} updated.` });
    };
    reader.readAsDataURL(file);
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
    <div className="flex flex-col lg:h-full lg:min-h-0">
      {/* Header outside the card */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1 shrink-0">
        <div>
          <h3 className="text-base md:text-lg font-bold text-gray-900 flex items-center gap-2">
            <FaBriefcase className="text-[#1f6fb2]" />
            <span>{roleTitle} Profile &amp; Authority Details</span>
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Provide your role, company information, location, links, and verification documents.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#1f6fb2] border border-blue-100">
          {roleTitle}
        </span>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-gray-200/80 p-5 sm:p-6 md:p-8 space-y-6 lg:flex-1 lg:min-h-0 lg:overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >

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

      {/* Company Profile Photo: Logo & Banner */}
      <div className="space-y-4 border-t border-gray-100 pt-5">
        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <FaCloudUploadAlt className="text-[#1f6fb2] text-xs" />
          <span>Company Profile Photo</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              key: "company_logo",
              fieldKey: "companyLogoUrl",
              label: "Company Logo",
              hint: "Square PNG, JPG, or WEBP (recommended 400x400, max 5MB).",
              previewClass: "w-20 h-20 rounded-xl object-cover border border-gray-200 bg-white",
            },
            {
              key: "company_banner",
              fieldKey: "companyBannerUrl",
              label: "Company Banner",
              hint: "Wide PNG, JPG, or WEBP (recommended 1200x360, max 5MB).",
              previewClass: "w-full h-20 rounded-xl object-cover border border-gray-200 bg-white",
            },
          ].map(({ key, fieldKey, label, hint, previewClass }) => {
            const imgUrl = form[fieldKey];
            return (
              <div
                key={key}
                className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4 flex flex-col justify-between gap-3"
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
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, [fieldKey]: "" }));
                        window.dispatchEvent(
                          new CustomEvent("company-media-updated", { detail: { [fieldKey]: "" } })
                        );
                      }}
                      className="text-xs font-semibold text-red-600 hover:text-red-700 shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}

                <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer transition-colors shadow-xs">
                  <FaCloudUploadAlt className="text-[#1f6fb2]" />
                  <span>{imgUrl ? `Change ${label}` : `Upload ${label}`}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      handleCompanyImageSelect(file, fieldKey, label);
                    }}
                  />
                </label>
              </div>
            );
          })}
        </div>
      </div>

      {/* Company Information */}
      <div className="space-y-4 border-t border-gray-100 pt-5">
        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <FaBuilding className="text-[#1f6fb2] text-xs" />
          <span>Company Details</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Company Name</label>
            <input
              type="text"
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
            rows={3}
            value={form.companyDescription}
            onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
            placeholder="Briefly describe your company, business model, and track record..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Company Website URL</label>
            <input
              type="url"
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
              disabled={!selectedCountry || availableStates.length === 0}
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
              disabled={!selectedState || availableCities.length === 0}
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

      {/* License / Registration Number */}
      <div className="border-t border-gray-100 pt-5">
        <label className={labelClass}>License / Registration Number</label>
        <input
          type="text"
          value={form.licenseNumber}
          onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
          placeholder="e.g. CIN / SEBI / Broker License No."
          className={inputClass}
        />
      </div>

      {/* Supporting Documents (Supabase Bucket Upload) */}
      <div className="space-y-4 border-t border-gray-100 pt-5">
        <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
          <FaFileAlt className="text-[#1f6fb2] text-xs" />
          <span>Verification Documents</span>
        </h4>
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
                className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    {label}
                  </p>
                  <p className="text-[11px] text-gray-400 leading-snug">{hint}</p>
                </div>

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

                {currentUrl && (() => {
                  const isImage =
                    /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(currentUrl) ||
                    currentUrl.startsWith("data:image/");
                  return (
                    <button
                      type="button"
                      onClick={() => setPreviewDoc({ url: currentUrl, label })}
                      className="group w-full text-left rounded-lg border border-emerald-200 bg-white hover:border-[#1f6fb2]/50 overflow-hidden transition-all shadow-2xs cursor-pointer"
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
                              <Eye className="w-3.5 h-3.5 text-[#1f6fb2]" />
                              Click to Preview
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-emerald-50/70 group-hover:bg-blue-50/60 transition-colors">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 truncate">
                            <FaFileAlt className="text-[#1f6fb2] shrink-0" />
                            <span className="truncate">{label} Preview</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1f6fb2] shrink-0">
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
    </form>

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
              <FaFileAlt className="text-[#1f6fb2] shrink-0" />
              <h4 className="text-sm font-bold text-slate-900 truncate">
                {previewDoc.label}
              </h4>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href={previewDoc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1f6fb2] hover:underline"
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
