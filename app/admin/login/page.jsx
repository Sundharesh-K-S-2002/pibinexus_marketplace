"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaShieldAlt, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your admin email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setIsSubmitting(false);
        return;
      }
      router.replace("/admin");
    } catch {
      setError("Network error. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#0f172a] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-8">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-12 h-12 rounded-2xl bg-[#008f70] text-white flex items-center justify-center shadow-md mb-3">
            <FaShieldAlt className="text-xl" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Admin Console</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to verify &amp; manage Marketplace users.</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Admin Email</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                <FaEnvelope className="text-sm" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm text-slate-900 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#008f70] focus:ring-4 focus:ring-[#008f70]/10 outline-none"
                placeholder="admin@company.com"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 inset-y-0 flex items-center text-slate-400">
                <FaLock className="text-sm" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 text-sm text-slate-900 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#008f70] focus:ring-4 focus:ring-[#008f70]/10 outline-none"
                placeholder="••••••••"
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 inset-y-0 w-11 grid place-items-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-[#008f70] hover:bg-[#007058] text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign In to Admin"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          <Link href="/marketplace" className="hover:text-slate-600 hover:underline">
            ← Back to Marketplace
          </Link>
        </p>
      </div>
    </div>
  );
}
