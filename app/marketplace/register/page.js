"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FaArrowLeft,
  FaEye,
  FaEyeSlash,
  FaShieldAlt,
  FaLock,
  FaUsers,
  FaCheckCircle,
  FaBuilding,
  FaUser,
  FaEnvelope,
} from "react-icons/fa";
import { registerSchema, mapZodErrors } from "@/lib/validation";

const ROLES = [
  {
    value: "Buyer",
    label: "Buyer",
    desc: "Acquire businesses & companies",
  },
  {
    value: "Seller",
    label: "Seller",
    desc: "List & sell your business",
  },
  {
    value: "Fund Investor",
    label: "Fund Investor",
    desc: "Invest capital into startups",
  },
  {
    value: "Fund Raiser",
    label: "Fund Raiser",
    desc: "Raise funding for your venture",
  },
];

export default function DMSRegister() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1 = Role Selection, 2 = Account Details, 3 = Email OTP Verification
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState("");
  const [otp, setOtp] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Simple Registration Fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("");
  const [accountType, setAccountType] = useState("individual"); // 'individual' | 'company'
  const [companyName, setCompanyName] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);

  const isCompanyRequired =
    role === "Seller" || role === "Fund Raiser" || accountType === "company";

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    clearFieldError("role");
    setErrorMsg("");
    if (selectedRole === "Seller" || selectedRole === "Fund Raiser") {
      setAccountType("company");
    }
  };

  const handleNextStep = () => {
    if (!role) {
      setFieldErrors({ role: "Please select your role to continue." });
      setErrorMsg("Please choose one of the 4 roles.");
      return;
    }
    setFieldErrors({});
    setErrorMsg("");
    setStep(2);
  };

  const sendSignupOtp = async (cleanEmail) => {
    const res = await fetch("/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail, purpose: "signup" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.retryAfterSeconds) {
        setResendCooldown(data.retryAfterSeconds);
      }
      throw new Error(data.error || "Failed to send verification code.");
    }
    setResendCooldown(data.resendCooldownSeconds || 60);
    return data;
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isSubmitting) return;
    setErrorMsg("");
    setInfoMsg("");
    setIsSubmitting(true);
    try {
      await sendSignupOtp(email.trim().toLowerCase());
      setOtp("");
      setInfoMsg("A new 6-digit verification code has been sent to your email.");
    } catch (error) {
      setErrorMsg(error.message || "Could not resend code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    // Step 2: Validate fields & send Email OTP
    if (step === 2) {
      const normalizedRole = role ? role.toLowerCase().trim().replace(/\s+/g, "_") : "";
      const cleanEmail = email.trim().toLowerCase();
      const parsed = registerSchema.safeParse({
        role: normalizedRole,
        accountType: isCompanyRequired ? "company" : "individual",
        companyName: companyName.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: cleanEmail,
        phoneNumber: phoneNumber.trim(),
        password,
        agreedTerms,
      });

      const nextErrors = parsed.success ? {} : mapZodErrors(parsed.error);
      if (!agreedTerms) {
        nextErrors.agreedTerms = "Please agree to the Terms of Service and Privacy Policy.";
      }

      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        setErrorMsg("Please fix the highlighted fields below.");
        return;
      }

      setFieldErrors({});
      setIsSubmitting(true);
      try {
        await sendSignupOtp(cleanEmail);
        setOtp("");
        setStep(3);
        setInfoMsg(`We sent a 6-digit code to ${cleanEmail}.`);
      } catch (error) {
        setErrorMsg(error.message || "Failed to send verification code.");
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Step 3: Verify Email OTP, then create account
    if (step === 3) {
      const cleanOtp = otp.replace(/\D/g, "");
      if (cleanOtp.length !== 6) {
        setFieldErrors({ otp: "Please enter the 6-digit verification code." });
        setErrorMsg("Please enter the 6-digit verification code sent to your email.");
        return;
      }

      const cleanEmail = email.trim().toLowerCase();
      setFieldErrors({});
      setIsSubmitting(true);
      try {
        const verifyRes = await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, otp: cleanOtp }),
        });
        const verifyData = await verifyRes.json().catch(() => ({}));
        if (!verifyRes.ok) {
          throw new Error(verifyData.error || "Invalid verification code.");
        }

        const formData = new FormData();
        formData.append("firstName", firstName.trim());
        formData.append("lastName", lastName.trim());
        formData.append("email", cleanEmail);
        formData.append("phoneNumber", phoneNumber.trim());
        formData.append("password", password);
        formData.append("participantType", role);
        formData.append("dealType", role === "Fund Investor" || role === "Fund Raiser" ? "Fundraising" : "M&A");
        formData.append("buyerType", isCompanyRequired ? "Company" : "Individual");
        if (isCompanyRequired) {
          formData.append("companyName", companyName.trim());
        }

        const res = await fetch("/api/auth/register", {
          method: "POST",
          body: formData,
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          if (data.fieldErrors) setFieldErrors(data.fieldErrors);
          throw new Error(data.error || "Registration failed. Please try again.");
        }

        // Clear sensitive password from memory immediately
        setPassword("");
        setOtp("");
        setSuccessMsg(
          "Email verified & account created! Redirecting you to sign in and enter the marketplace..."
        );
        setTimeout(() => {
          router.push("/marketplace/login");
        }, 1800);
      } catch (error) {
        setErrorMsg(error.message || "Verification failed.");
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="min-h-dvh w-full bg-gradient-to-br from-[#f2f9fb] via-[#eaf6f8] to-[#dff3f2] flex flex-col font-sans overflow-x-hidden relative">
      {/* Decorative Soft Flowing Background Waves */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full"
      >
        <path
          d="M-100,720 C260,560 520,860 920,700 C1180,595 1340,680 1540,610 L1540,920 L-100,920 Z"
          fill="#bae6fd"
          fillOpacity="0.4"
        />
        <path
          d="M-100,800 C320,680 620,890 1040,760 C1260,690 1390,740 1540,700 L1540,920 L-100,920 Z"
          fill="#99f6e4"
          fillOpacity="0.35"
        />
      </svg>

      {/* Subtle Bottom-Left Architectural Building Accent */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 220"
        fill="none"
        className="pointer-events-none block absolute left-0 bottom-0 w-52 sm:w-60 md:w-64 lg:w-72 opacity-30 md:opacity-25"
      >
        <polygon points="0,220 0,85 95,45 95,220" fill="#2ec4b6" />
        <polygon points="95,220 95,45 165,75 165,220" fill="#1f6fb2" />
        <polygon points="150,220 150,125 225,100 225,220" fill="#7dd3fc" />
        <line x1="20" y1="95" x2="20" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="45" y1="82" x2="45" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="70" y1="68" x2="70" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.6" />
        <line x1="120" y1="65" x2="120" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
        <line x1="145" y1="78" x2="145" y2="220" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>

      {/* Subtle Bottom-Right Architectural Building Accent (Mobile) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 180"
        fill="none"
        className="pointer-events-none md:hidden absolute right-0 bottom-0 w-40 sm:w-48 opacity-25"
      >
        <polygon points="80,180 80,65 155,35 155,180" fill="#2ec4b6" />
        <polygon points="155,180 155,35 220,60 220,180" fill="#1f6fb2" />
        <polygon points="20,180 20,105 90,85 90,180" fill="#7dd3fc" />
        <line x1="105" y1="58" x2="105" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.55" />
        <line x1="130" y1="48" x2="130" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.55" />
        <line x1="180" y1="50" x2="180" y2="180" stroke="#ffffff" strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>

      {/* Top Navigation Bar */}
      <header className="relative z-20 w-full max-w-[1600px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 md:pt-8 flex items-center justify-between">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2.5 text-xl font-bold text-[#0f172a]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/icon-transparent.webp"
            alt="PiBi Nexus Logo"
            className="h-9 w-auto object-contain"
          />
          <span>
            PiBi <span className="bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent">Nexus</span>
          </span>
        </Link>

        <Link
          href="/marketplace/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-[#1f6fb2] bg-white/95 border border-slate-200/80 shadow-xs px-4 py-2 rounded-full transition-all"
        >
          <FaArrowLeft className="text-xs" />
          <span>Sign In</span>
        </Link>
      </header>

      {/* Main Container */}
      <div className="relative z-20 flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-12 py-6 md:py-10 flex flex-col md:flex-row items-center justify-center md:justify-between gap-8 lg:gap-14">
        {/* Left Info Column (Desktop) */}
        <div className="hidden md:flex flex-col justify-center md:w-[48%] lg:w-[50%]">
          <h1 className="text-4xl md:text-5xl lg:text-[54px] font-extrabold text-[#0f172a] leading-[1.12] tracking-tight mb-5">
            Connect With{" "}
            <span className="bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] bg-clip-text text-transparent">
              Verified
            </span>{" "}
            Buyers, Sellers &amp; Investors
          </h1>

          <p className="text-base md:text-lg lg:text-xl text-slate-600 leading-relaxed max-w-xl mb-9">
            Create your account in under a minute. Add your preferences, financials, or teaser details later inside your dashboard for better recommendations.
          </p>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-teal-100 shadow-xs flex items-center justify-center text-[#1f6fb2] shrink-0">
                <FaUsers className="text-base" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-[#0f172a]">4 Marketplace Roles</h3>
                <p className="text-sm lg:text-base text-slate-500 mt-0.5">
                  Buyer, Seller, Fund Investor, and Fund Raiser.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/95 border border-teal-100 shadow-xs flex items-center justify-center text-[#008f70] shrink-0">
                <FaLock className="text-base" />
              </div>
              <div>
                <h3 className="text-base lg:text-lg font-bold text-[#0f172a]">Smart Recommendations</h3>
                <p className="text-sm lg:text-base text-slate-500 mt-0.5">
                  Complete your profile or teaser anytime to unlock better matches.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Registration Card */}
        <div className="w-full md:w-[50%] lg:w-[48%] flex justify-center md:justify-end">
          <div className="relative w-full max-w-[580px] lg:max-w-[600px]">
            {/* Smooth Cave / Dome Arch with full top-to-bottom gradient behind the card */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute -top-40 -bottom-32 left-1/2 -translate-x-1/2 w-[700px] rounded-t-full bg-[linear-gradient(180deg,rgba(31,111,178,0.32)_0%,rgba(46,196,182,0.30)_100%)]"
            />
            <div className="relative z-10 w-full bg-white rounded-3xl shadow-[0_20px_55px_-12px_rgba(31,111,178,0.18)] border border-slate-200/80 px-6 sm:px-8 md:px-10 py-7 md:py-9">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-3.5">
                  <span className={`h-1.5 w-12 rounded-full transition-colors ${step >= 1 ? "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)]" : "bg-slate-200"}`} />
                  <span className={`h-1.5 w-12 rounded-full transition-colors ${step >= 2 ? "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)]" : "bg-slate-200"}`} />
                  <span className={`h-1.5 w-12 rounded-full transition-colors ${step >= 3 ? "bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)]" : "bg-slate-200"}`} />
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-[#0f172a] tracking-tight">
                  {step === 1
                    ? "Choose your role"
                    : step === 2
                      ? "Create your account"
                      : "Verify your email"}
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  {step === 1
                    ? "Step 1 of 3 — Select how you want to use the marketplace."
                    : step === 2
                      ? `Step 2 of 3 — Registering as ${role}.`
                      : "Step 3 of 3 — Enter the 6-digit code sent to your inbox."}
                </p>
              </div>

              {successMsg ? (
                <div className="py-10 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                    <FaCheckCircle className="text-3xl" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0f172a] mb-2">
                    Registration Successful
                  </h3>
                  <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
                    {successMsg}
                  </p>
                  <p className="text-xs text-slate-400 mt-4">Redirecting to sign in...</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-3">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                      {errorMsg}
                    </div>
                  )}
                  {infoMsg && !errorMsg && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-sm font-medium">
                      {infoMsg}
                    </div>
                  )}

                  {/* STEP 1: Role Selection Only */}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ROLES.map((item) => {
                          const active = role === item.value;
                          return (
                            <button
                              key={item.value}
                              type="button"
                              onClick={() => handleRoleSelect(item.value)}
                              className={`text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${active
                                ? "border-[#1f6fb2] bg-teal-50 ring-2 ring-[#1f6fb2]/15 shadow-xs"
                                : "border-slate-200 bg-slate-50/70 hover:bg-slate-100/80"
                                }`}
                            >
                              <div className={`text-sm font-bold ${active ? "text-[#1f6fb2]" : "text-slate-900"}`}>
                                {item.label}
                              </div>
                              <div className="text-xs text-slate-500 leading-snug mt-1">
                                {item.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      {fieldErrors.role && <p className="text-xs text-red-600 font-medium">{fieldErrors.role}</p>}

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="w-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] hover:brightness-105 active:scale-[0.99] text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-teal-600/20 text-sm cursor-pointer"
                      >
                        Next
                      </button>
                    </div>
                  )}

                  {/* STEP 2: Account Details */}
                  {step === 2 && (
                    <>
                      {/* 2. Account Type Toggle (Buyer / Fund Investor only) */}
                      {(role === "Buyer" || role === "Fund Investor") && (
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            Account Type
                          </label>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setAccountType("individual")}
                              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${accountType === "individual"
                                ? "border-[#1f6fb2] bg-teal-50 text-[#1f6fb2]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                              <FaUser className="text-xs" />
                              <span>Individual</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setAccountType("company")}
                              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${accountType === "company"
                                ? "border-[#1f6fb2] bg-teal-50 text-[#1f6fb2]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                                }`}
                            >
                              <FaBuilding className="text-xs" />
                              <span>Company / Firm</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 3. Company Name (Only when registering as a Company) */}
                      {role && isCompanyRequired && (
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                            Company / Organization Name <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                              <FaBuilding className="text-sm" />
                            </span>
                            <input
                              type="text"
                              value={companyName}
                              onChange={(e) => { setCompanyName(e.target.value); clearFieldError("companyName"); }}
                              className={`w-full pl-10 pr-4 py-3 text-sm text-slate-900 rounded-xl border ${fieldErrors.companyName ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                              placeholder="Acme Ventures Pvt Ltd"
                            />
                          </div>
                          {fieldErrors.companyName && <p className="text-xs text-red-600 mt-1.5 font-medium">{fieldErrors.companyName}</p>}
                        </div>
                      )}

                      {/* 4. First & Last Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                            First Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="firstName"
                            autoComplete="given-name"
                            value={firstName}
                            onChange={(e) => { setFirstName(e.target.value); clearFieldError("firstName"); }}
                            className={`w-full px-4 py-3 text-sm text-slate-900 rounded-xl border ${fieldErrors.firstName ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                            placeholder="John"
                          />
                          {fieldErrors.firstName && <p className="text-xs text-red-600 mt-1.5 font-medium">{fieldErrors.firstName}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                            Last Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            name="lastName"
                            autoComplete="family-name"
                            value={lastName}
                            onChange={(e) => { setLastName(e.target.value); clearFieldError("lastName"); }}
                            className={`w-full px-4 py-3 text-sm text-slate-900 rounded-xl border ${fieldErrors.lastName ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                            placeholder="Doe"
                          />
                          {fieldErrors.lastName && <p className="text-xs text-red-600 mt-1.5 font-medium">{fieldErrors.lastName}</p>}
                        </div>
                      </div>

                      {/* 5 & 6. Email + Phone Number (2-column compact row) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Email <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <span className="pointer-events-none absolute left-3 inset-y-0 flex items-center text-slate-400">
                              <FaEnvelope className="text-xs" />
                            </span>
                            <input
                              type="email"
                              name="email"
                              autoComplete="email"
                              value={email}
                              onChange={(e) => { setEmail(e.target.value); clearFieldError("email"); }}
                              className={`w-full pl-9 pr-3 py-2.5 text-sm text-slate-900 rounded-xl border ${fieldErrors.email ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                              placeholder="john@example.com"
                            />
                          </div>
                          {fieldErrors.email && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.email}</p>}
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Phone Number <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="tel"
                            name="phoneNumber"
                            autoComplete="tel"
                            inputMode="tel"
                            value={phoneNumber}
                            onChange={(e) => { setPhoneNumber(e.target.value); clearFieldError("phoneNumber"); }}
                            className={`w-full px-3.5 py-2.5 text-sm text-slate-900 rounded-xl border ${fieldErrors.phoneNumber ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                            placeholder="+91 98765 43210"
                          />
                          {fieldErrors.phoneNumber && <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.phoneNumber}</p>}
                        </div>
                      </div>

                      {/* 7. Password */}
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Password <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                            <FaLock className="text-sm" />
                          </span>
                          <input
                            type={showPassword ? "text" : "password"}
                            name="password"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }}
                            className={`w-full pl-10 pr-11 py-3 text-sm text-slate-900 rounded-xl border ${fieldErrors.password ? "border-red-400 bg-red-50/40" : "border-slate-200 bg-slate-50/70"} focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                            placeholder="Min 8 chars, letters & numbers"
                          />
                          <button
                            type="button"
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-0 inset-y-0 w-11 grid place-items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? <FaEyeSlash size={17} /> : <FaEye size={17} />}
                          </button>
                        </div>
                        {fieldErrors.password && <p className="text-xs text-red-600 mt-1.5 font-medium">{fieldErrors.password}</p>}
                      </div>

                      {/* 7. Terms */}
                      <div>
                        <label className="flex items-start gap-2.5 pt-1 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={(e) => { setAgreedTerms(e.target.checked); clearFieldError("agreedTerms"); }}
                            className="mt-0.5 w-4 h-4 text-[#1f6fb2] border-slate-300 rounded focus:ring-[#1f6fb2] cursor-pointer"
                          />
                          <span className="text-xs text-slate-600 leading-relaxed">
                            I agree to the{" "}
                            <a href="#" className="text-[#1f6fb2] font-medium hover:underline">
                              Terms of Service
                            </a>{" "}
                            and{" "}
                            <a href="#" className="text-[#1f6fb2] font-medium hover:underline">
                              Privacy Policy
                            </a>
                            .
                          </span>
                        </label>
                        {fieldErrors.agreedTerms && <p className="text-xs text-red-600 mt-1.5 font-medium">{fieldErrors.agreedTerms}</p>}
                      </div>

                      {/* Info note */}
                      <p className="text-[11px] text-slate-500 bg-blue-50/70 border border-blue-100 rounded-xl px-3.5 py-2.5">
                        Tip: You can enter the marketplace right away and verify your identity from your profile whenever you&apos;re ready to contact a deal.
                      </p>

                      <div className="flex gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => { setErrorMsg(""); setStep(1); }}
                          className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl transition-colors text-sm cursor-pointer"
                        >
                          Back
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-2/3 bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] hover:brightness-105 active:scale-[0.99] text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-teal-600/20 text-sm cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? "Sending code..." : "Create Account"}
                        </button>
                      </div>
                    </>
                  )}

                  {/* STEP 3: Email OTP Verification */}
                  {step === 3 && (
                    <div className="space-y-4">
                      <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-center">
                        <p className="text-xs text-slate-500">Verification code sent to</p>
                        <p className="text-sm font-semibold text-slate-900 break-all mt-0.5">
                          {email.trim().toLowerCase()}
                        </p>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5 text-center">
                          6-Digit Verification Code
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={6}
                          value={otp}
                          onChange={(e) => {
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                            clearFieldError("otp");
                          }}
                          placeholder="000000"
                          className={`w-full text-center tracking-[0.6em] text-2xl font-bold text-slate-900 py-3.5 px-4 rounded-xl border ${fieldErrors.otp
                            ? "border-red-400 bg-red-50/40"
                            : "border-slate-200 bg-slate-50/70"
                            } focus:bg-white focus:border-[#1f6fb2] focus:ring-4 focus:ring-[#1f6fb2]/10 outline-none transition-all`}
                        />
                        {fieldErrors.otp && (
                          <p className="text-xs text-red-600 mt-1.5 font-medium text-center">
                            {fieldErrors.otp}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <button
                          type="button"
                          onClick={() => {
                            setErrorMsg("");
                            setInfoMsg("");
                            setStep(2);
                          }}
                          className="text-slate-600 hover:text-[#1f6fb2] font-medium cursor-pointer"
                        >
                          Change email
                        </button>
                        <button
                          type="button"
                          disabled={resendCooldown > 0 || isSubmitting}
                          onClick={handleResendOtp}
                          className="text-[#1f6fb2] font-semibold hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
                        >
                          {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-[linear-gradient(135deg,#1f6fb2,#2ec4b6)] hover:brightness-105 active:scale-[0.99] text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-teal-600/20 text-sm cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? "Verifying & creating account..." : "Verify & Create Account"}
                      </button>
                    </div>
                  )}
                </form>
              )}

              {!successMsg && (
                <>
                  <div className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-slate-200" />
                    <span className="text-xs font-medium text-slate-400">or</span>
                    <div className="flex-1 h-px bg-slate-200" />
                  </div>
                  <p className="text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link href="/marketplace/login" className="text-[#1f6fb2] font-semibold hover:underline">
                      Sign in
                    </Link>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
