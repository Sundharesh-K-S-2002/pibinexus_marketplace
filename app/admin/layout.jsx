"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { FaShieldAlt, FaThLarge, FaUserCheck, FaSignOutAlt } from "react-icons/fa";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setChecking(false);
      return;
    }
    let active = true;
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) {
          if (active) router.replace("/admin/login");
          return;
        }
        const data = await res.json();
        if (active) {
          setAdmin(data.admin);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });
    return () => { active = false; };
  }, [isLoginPage, router]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (isLoginPage) return <>{children}</>;

  if (checking) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-[#008f70] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: FaThLarge, exact: true },
    { href: "/admin/verifications", label: "User Verifications", icon: FaUserCheck, exact: false },
  ];

  return (
    <div className="min-h-screen flex bg-[#f8fafc] font-sans text-slate-900">
      <aside className="w-60 bg-[#0f172a] text-white flex flex-col py-6 px-4 shrink-0 sticky top-0 h-screen">
        <Link href="/admin" className="flex items-center gap-2.5 px-2 mb-8">
          <div className="w-9 h-9 rounded-lg bg-[#008f70] flex items-center justify-center shrink-0">
            <FaShieldAlt className="text-base" />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight">PiBi Admin</div>
            <div className="text-[11px] text-slate-400">Marketplace Console</div>
          </div>
        </Link>

        <nav className="flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active ? "bg-[#008f70] text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto pt-4 border-t border-slate-800">
          <div className="px-2 mb-3">
            <div className="text-xs font-semibold text-white truncate">{admin?.name || "Admin"}</div>
            <div className="text-[11px] text-slate-400 truncate">{admin?.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
          >
            <FaSignOutAlt className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-6 md:p-8">{children}</main>
    </div>
  );
}
