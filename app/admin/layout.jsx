"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { FaShieldAlt, FaThLarge, FaUserCheck, FaSignOutAlt } from "react-icons/fa";

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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
    <div className="min-h-screen flex flex-col md:flex-row bg-[#f8fafc] font-sans text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 bg-[#0f172a] text-white flex-col py-6 px-4 shrink-0 sticky top-0 h-screen">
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

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 h-13 bg-[#0f172a] text-white px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
        <Link href="/admin" className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#008f70] flex items-center justify-center shrink-0">
            <FaShieldAlt className="text-xs" />
          </div>
          <div className="min-w-0">
            <div className="text-[13px] font-bold leading-tight truncate">PiBi Admin</div>
          </div>
        </Link>
        <button
          type="button"
          aria-label="Open admin navigation menu"
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-1.5 -mr-1 text-slate-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-900/60 backdrop-blur-[1px] flex"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <aside
            className="w-[250px] max-w-[80vw] h-full bg-[#0f172a] text-white flex flex-col py-4 px-3.5 shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 min-w-0"
              >
                <div className="w-8 h-8 rounded-lg bg-[#008f70] flex items-center justify-center shrink-0">
                  <FaShieldAlt className="text-sm" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold leading-tight">PiBi Admin</div>
                  <div className="text-[10px] text-slate-400 truncate">Marketplace Console</div>
                </div>
              </Link>
              <button
                type="button"
                aria-label="Close admin navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                      active ? "bg-[#008f70] text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-3 border-t border-slate-800">
              <div className="px-2 mb-2.5">
                <div className="text-[11px] font-semibold text-white truncate">{admin?.name || "Admin"}</div>
                <div className="text-[10px] text-slate-400 truncate">{admin?.email}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors cursor-pointer"
              >
                <FaSignOutAlt className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8">{children}</main>
    </div>
  );
}
