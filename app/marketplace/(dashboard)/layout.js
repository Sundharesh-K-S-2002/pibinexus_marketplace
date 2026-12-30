"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Menu, X, ChevronRight } from "lucide-react";
import { FaThLarge, FaSearch, FaBriefcase, FaFolderOpen, FaChartLine, FaEnvelope, FaUser, FaPowerOff, FaRegBell, FaFileAlt } from "react-icons/fa";

export default function MarketplaceLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');
  const [isMounted, setIsMounted] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfilePrompt, setShowProfilePrompt] = useState(false);

  useEffect(() => {
    if (!isMounted || !userRole) return;
    
    const fetchNotifications = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const userName = localStorage.getItem('userName');
        const companyId = localStorage.getItem('companyId');
        if (!userId && !userName) return;

        let allNotifs = [];

        // 1. If seller, fetch project deal proposals
        if (userRole === 'seller' && companyId) {
          try {
            const vdrRoleItem = localStorage.getItem('vdrRole') || 'super_admin';
            const projRes = await fetch(`/api/dms/projects?companyId=${companyId}&userId=${userId}&role=${vdrRoleItem}`);
            if (projRes.ok) {
              const projData = await projRes.json();
              const projects = projData.projects || [];
              projects.forEach((proj) => {
                if ((proj.pendingProposalsCount || 0) > 0) {
                  allNotifs.push({
                    id: `proposal-${proj.id}`,
                    type: 'proposal',
                    projectId: proj.id,
                    message: `${proj.pendingProposalsCount === 1 ? '1 new deal proposal' : `${proj.pendingProposalsCount} new deal proposals`} for "${proj.name}"`,
                    time: 'Proposal Awaiting Review',
                    link: `/dms/deal?projectId=${proj.id}&projectName=${encodeURIComponent(proj.name)}`
                  });
                }
              });
            }
          } catch (projErr) {
            console.error("Failed to fetch deal proposals for notifications", projErr);
          }
        }

        // 2. Fetch messages
        try {
          const res = await fetch(`/api/dms/messages?userId=${userId || 'seller-123'}`);
          if (res.ok) {
            const data = await res.json();
            // Filter unread messages sent TO me
            const unread = (data.messages || []).filter(msg => {
              const isFromMe = (msg.senderRole === userRole) || (msg.senderId === userId) || (msg.senderName === userName);
              return !msg.isRead && !isFromMe;
            });
            
            // Map to notification format
            const formattedNotifs = unread.map(msg => ({
              id: msg.id,
              type: 'message',
              message: `New message from ${msg.senderName}`,
              time: new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
              link: '/marketplace/inbox',
              senderId: msg.senderId
            }));

            allNotifs = [...allNotifs, ...formattedNotifs];
          }
        } catch (msgErr) {
          console.error("Failed to fetch messages for notifications", msgErr);
        }

        setNotifications(allNotifs);
      } catch (e) {
        console.error("Failed to fetch notifications");
      }
    };

    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000); // Poll every 5s
    const handleProposalUpdate = () => fetchNotifications();
    window.addEventListener('deal-proposal-submitted', handleProposalUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('deal-proposal-submitted', handleProposalUpdate);
    };
  }, [isMounted, userRole]);

  useEffect(() => {
    let active = true;
    const verifyAuth = async () => {
      try {
        const res = await fetch('/api/auth/me', { cache: 'no-store' });
        if (!res.ok) {
          if (active) router.replace('/marketplace/login');
          return;
        }
        const { user } = await res.json();
        const ALLOWED_ROLES = ['buyer', 'seller', 'fund_investor', 'fund_raiser'];
        if (!ALLOWED_ROLES.includes((user?.role || '').toLowerCase())) {
          if (active) router.replace('/marketplace/login');
          return;
        }
        if (active) {
          setUserRole((user.role || 'buyer').toLowerCase());
          setUserName(user.name || 'User');
          setIsMounted(true);
          const dismissed = localStorage.getItem('hideProfileCompletionBanner');
          if (!dismissed) setShowProfilePrompt(true);
        }
      } catch {
        if (active) router.replace('/marketplace/login');
      }
    };
    verifyAuth();
    return () => { active = false; };
  }, [router]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('dmsRole');
    localStorage.removeItem('companyId');
    localStorage.removeItem('companyName');
    localStorage.removeItem('userName');
    router.push('/marketplace/login');
  };

  const getIsActive = (path) => pathname === path || pathname.startsWith(path + '/');

  if (!isMounted || !userRole) {
    return (
      <div className="flex min-h-screen bg-[#f8fafc]">
        <aside className="hidden md:flex w-[72px] bg-[#111827] flex-col items-center py-6 shrink-0 h-screen sticky top-0 z-50">
          <div className="w-10 h-10 bg-[#008f70] rounded-md mb-8"></div>
        </aside>
        <div className="flex-1 flex flex-col min-w-0 bg-[#f8fafc]"></div>
      </div>
    );
  }

  let title = "Overview";
  if (pathname.includes('/find_deal')) title = userRole === 'seller' ? "Find Buyers" : "Find Deal";
  else if (pathname.includes('/inbox')) title = "Inbox";
  else if (pathname.includes('/profile')) title = "Profile";
  else if (pathname.includes('/templates')) title = "Message Templates";
  else if (pathname.includes('/my_teaser')) title = "My Teaser";
  else if (pathname.includes('/teaser')) title = "Teasers";

  const isSellerSide = userRole === 'seller' || userRole === 'fund_raiser';
  const isBuyerSide = userRole === 'buyer' || userRole === 'fund_investor';

  const mobileNavItems = [
    { href: "/marketplace/overview", label: "Overview", icon: FaThLarge },
    { href: "/marketplace/find_deal", label: isSellerSide ? "Find Buyers" : "Find Deals", icon: FaSearch },
    { href: "/marketplace/inbox", label: "Messages", icon: FaEnvelope },
    ...(isSellerSide
      ? [{ href: "/marketplace/teaser", label: "Documents", icon: FaFileAlt }]
      : [{ href: "/marketplace/my_teaser", label: "Documents", icon: FaFileAlt }]),
  ];

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans text-gray-900 selection:bg-teal-600/20">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[72px] bg-[#111827] flex-col items-center py-6 shrink-0 h-screen sticky top-0 z-50">
        <Link href="/marketplace/overview" className="w-10 h-10 bg-[#008f70] rounded-md flex items-center justify-center text-white font-bold text-xl mb-8 shadow-sm cursor-pointer hover:bg-[#007058] transition-colors">
          D
        </Link>
        <div className="flex flex-col gap-4 w-full items-center">
          <Link href="/marketplace/overview" className="relative p-3 w-full flex justify-center text-white group" title="Overview">
            {getIsActive('/marketplace/overview') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
            <div className={`${getIsActive('/marketplace/overview') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
              <FaThLarge className={`${getIsActive('/marketplace/overview') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
            </div>
          </Link>
          <Link href="/marketplace/find_deal" className="relative p-3 w-full flex justify-center text-white group" title={isSellerSide ? "Find Buyers" : "Find Deal"}>
            {getIsActive('/marketplace/find_deal') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
            <div className={`${getIsActive('/marketplace/find_deal') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
              <FaSearch className={`${getIsActive('/marketplace/find_deal') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
            </div>
          </Link>
          <Link href="/marketplace/inbox" className="relative p-3 w-full flex justify-center text-white group mt-1" title="Inbox">
            {getIsActive('/marketplace/inbox') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
            <div className={`${getIsActive('/marketplace/inbox') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
              <FaEnvelope className={`${getIsActive('/marketplace/inbox') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
            </div>
          </Link>
          {isSellerSide && (
            <Link href="/marketplace/teaser" className="relative p-3 w-full flex justify-center text-white group mt-1" title="Teaser">
              {getIsActive('/marketplace/teaser') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
              <div className={`${getIsActive('/marketplace/teaser') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
                <FaBriefcase className={`${getIsActive('/marketplace/teaser') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
              </div>
            </Link>
          )}
          {isBuyerSide && (
            <Link href="/marketplace/my_teaser" className="relative p-3 w-full flex justify-center text-white group mt-1" title="My Teaser">
              {getIsActive('/marketplace/my_teaser') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
              <div className={`${getIsActive('/marketplace/my_teaser') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
                <FaBriefcase className={`${getIsActive('/marketplace/my_teaser') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
              </div>
            </Link>
          )}
          <Link href="/marketplace/profile" className="relative p-3 w-full flex justify-center text-white group mt-1" title="Profile">
            {getIsActive('/marketplace/profile') && <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-[#008f70] rounded-r-md"></div>}
            <div className={`${getIsActive('/marketplace/profile') ? 'bg-[#1f2937]' : ''} p-2.5 rounded-lg hover:bg-[#1f2937] transition-colors`}>
              <FaUser className={`${getIsActive('/marketplace/profile') ? 'text-gray-200' : 'text-gray-400 group-hover:text-white transition-colors'} w-[20px] h-[20px]`} />
            </div>
          </Link>
        </div>
        <div className="mt-auto flex flex-col gap-4 text-gray-400 w-full items-center">
          <button className="p-3 hover:text-red-400 transition-colors" title="Logout" onClick={handleLogout}>
            <FaPowerOff className="w-[22px] h-[22px]" />
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-900/50 backdrop-blur-[1px] flex"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <aside
            className="w-[280px] max-w-[82vw] h-full bg-[#111827] text-white flex flex-col py-5 px-4 shadow-2xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between mb-6">
              <Link
                href="/marketplace/overview"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 min-w-0"
              >
                <div className="w-8 h-8 bg-[#008f70] rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm">
                  D
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white leading-tight">DMS</div>
                  <div className="text-[11px] text-slate-400 truncate">Deal Management System</div>
                </div>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Section Label */}
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 px-3 mb-1.5">
              WORKSPACE
            </div>

            {/* Menu Items */}
            <nav className="flex flex-col gap-1">
              {mobileNavItems.map((item) => {
                const Icon = item.icon;
                const active = getIsActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors ${
                      active
                        ? "bg-[#008f70] text-white shadow-sm"
                        : "text-slate-200 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {active && <ChevronRight size={15} className="shrink-0" />}
                  </Link>
                );
              })}
            </nav>

            {/* Bottom Profile & Logout */}
            <div className="mt-auto pt-3 border-t border-slate-800/80 flex flex-col gap-1">
              <Link
                href="/marketplace/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors ${
                  getIsActive("/marketplace/profile")
                    ? "bg-[#008f70] text-white shadow-sm"
                    : "text-slate-200 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <FaUser className="w-3.5 h-3.5 shrink-0" />
                  <span>My Profile</span>
                </span>
                {getIsActive("/marketplace/profile") && <ChevronRight size={15} className="shrink-0" />}
              </Link>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors text-left cursor-pointer"
              >
                <FaPowerOff className="w-3.5 h-3.5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 md:h-[72px] border-b border-gray-200/80 flex items-center justify-between gap-2 px-4 md:px-8 bg-white/95 backdrop-blur-md shrink-0 z-40 sticky top-0">
          <div className="flex min-w-0 items-center gap-2.5 md:gap-6">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-1.5 -ml-1.5 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <Menu size={22} />
            </button>
            <div className="truncate text-[13px] md:text-[17px] font-bold text-gray-900 tracking-tight capitalize">{title}</div>
          </div>
          <div className="flex min-w-0 items-center gap-2.5 md:gap-8">
            <div className="relative">
              <button
                className="relative w-9 h-9 md:w-auto md:h-auto rounded-full bg-gray-100/80 hover:bg-gray-200/70 md:bg-transparent md:hover:bg-transparent flex items-center justify-center text-gray-700 md:text-gray-800 hover:text-black transition-colors"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <FaRegBell className="w-[17px] h-[17px] md:w-[20px] md:h-[20px]" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 md:-top-[2px] md:-right-[2px] w-2.5 h-2.5 bg-[#008f70] rounded-full border-2 border-white shadow-xs"></span>
                )}
              </button>

              {showNotifications && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    aria-hidden="true"
                    onClick={() => setShowNotifications(false)}
                  />
                  <div className="fixed inset-x-3 top-[58px] md:absolute md:inset-x-auto md:right-0 md:top-full md:mt-3 md:w-80 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-bold text-gray-900 text-sm">Notifications</h3>
                    {notifications.length > 0 && (
                      <span className="text-xs font-bold bg-[#e6fbf2] text-[#008f70] px-2 py-0.5 rounded-full">{notifications.length} new</span>
                    )}
                  </div>
                  <div className="max-h-[350px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 flex flex-col items-center justify-center text-center">
                        <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                          <FaRegBell className="text-gray-400 text-xl" />
                        </div>
                        <p className="text-gray-900 font-bold text-sm mb-1">No notifications</p>
                        <p className="text-gray-500 text-xs">You're all caught up!</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-100">
                        {notifications.map((notif, idx) => (
                          <div 
                            key={idx} 
                            className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex gap-3"
                            onClick={async () => {
                              if (notif.type === 'message') {
                                try {
                                  await fetch('/api/dms/messages', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ messageIds: [notif.id] })
                                  });
                                } catch (e) {
                                  console.error(e);
                                }
                                if (notif.senderId) {
                                  sessionStorage.setItem('openPartnerId', notif.senderId);
                                }
                              } else if (notif.type === 'proposal' && notif.projectId) {
                                try {
                                  localStorage.setItem(`viewed_deal_${notif.projectId}`, Date.now().toString());
                                  window.dispatchEvent(new Event('deal-proposal-submitted'));
                                } catch (e) {}
                              }
                              setNotifications(prev => prev.filter(n => n.id !== notif.id));
                              setShowNotifications(false);
                              router.push(notif.link || '/marketplace/inbox');
                            }}
                          >
                            <div className="w-2 h-2 mt-1.5 bg-[#008f70] rounded-full shrink-0"></div>
                            <div>
                              <p className="text-sm text-gray-800 font-medium leading-tight mb-1">{notif.message}</p>
                              <p className="text-xs text-[#008f70] font-medium">{notif.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <div 
                      className="p-3 border-t border-gray-100 text-center bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={async () => {
                        try {
                          const userId = localStorage.getItem('userId');
                          await fetch('/api/dms/messages', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ userId: userId || 'seller-123' })
                          });
                          notifications.forEach(n => {
                            if (n.type === 'proposal' && n.projectId) {
                              localStorage.setItem(`viewed_deal_${n.projectId}`, Date.now().toString());
                            }
                          });
                          window.dispatchEvent(new Event('deal-proposal-submitted'));
                          setNotifications([]);
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                    >
                      <span className="text-xs font-bold text-[#008f70]">Mark all as read</span>
                    </div>
                  )}
                  </div>
                </>
              )}
            </div>
            <div className="flex min-w-0 items-center gap-2.5 md:gap-3">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-100 border border-gray-200/80 md:border-0 flex items-center justify-center text-[#003b5c] font-bold text-xs md:text-[15px] shrink-0">
                {userName ? userName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'VP'}
              </div>
              <div className="hidden md:flex flex-col min-w-0">
                <span className="text-gray-900 font-bold text-[15px] leading-tight truncate tracking-tight">{userName || 'Vairajothi P.'}</span>
                <span className="text-gray-500 font-medium text-[13px] leading-tight truncate">{userRole === 'admin' ? 'Super Admin' : (userRole || 'Buyer')}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full bg-[#f8fafc]">
          {showProfilePrompt && !pathname.includes('/profile') && (
            <div className="mx-4 md:mx-8 mt-4 mb-2 rounded-xl border border-teal-200 bg-teal-50/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 text-sm">
              <div className="text-teal-900">
                <span className="font-bold">Get better recommendations:</span>{" "}
                {isSellerSide
                  ? "Complete your company profile and teaser details (financials, asking price, industry) so matched buyers can find you."
                  : "Complete your investment profile (target industries, deal size, geography) so we can recommend the best matches."}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href={isSellerSide ? "/marketplace/teaser" : "/marketplace/profile"}
                  className="px-3.5 py-1.5 rounded-lg bg-[#008f70] hover:bg-[#007058] text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  {isSellerSide ? "Complete Teaser" : "Complete Profile"}
                </Link>
                <button
                  type="button"
                  aria-label="Dismiss banner"
                  onClick={() => {
                    localStorage.setItem('hideProfileCompletionBanner', '1');
                    setShowProfilePrompt(false);
                  }}
                  className="p-1 text-teal-700 hover:text-teal-900 rounded cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
