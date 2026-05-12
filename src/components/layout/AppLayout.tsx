import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MenuIcon, LayoutDashboardIcon, ZapIcon, CalendarIcon, SparklesIcon,
  UserIcon, SettingsIcon, LogOutIcon, XIcon, PlusIcon, BellIcon,
  ChevronRightIcon, Trash2Icon, CheckIcon, LockIcon, CrownIcon,
  TrendingUpIcon, RefreshCwIcon, XCircleIcon,
} from 'lucide-react';
import { useApp, Notification, AI_FREE_CREDITS_TOTAL } from '../../contexts/AppContext';
import { useLanguage } from '../../contexts/LanguageContext';

const NAV_KEYS = [
  { href: '/dashboard', icon: LayoutDashboardIcon, key: 'dashboard' },
  { href: '/events',    icon: ZapIcon,              key: 'events'    },
  { href: '/calendar',  icon: CalendarIcon,         key: 'calendar'  },
  { href: '/ai',        icon: SparklesIcon,         key: 'aiAssistant'},
  { href: '/upgrade',   icon: TrendingUpIcon,       key: 'pricing'   },
  { href: '/profile',   icon: UserIcon,             key: 'profile'   },
  { href: '/settings',  icon: SettingsIcon,         key: 'settings'  },
];

const NOTIF_COLOR: Record<string, string> = {
  rsvp:'#10B981', checkin:'#C9A24A', event:'#a78bfa', system:'#60a5fa', reminder:'#f59e0b',
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen,      setSidebarOpen]      = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notifOpen,        setNotifOpen]        = useState(false);

  const {
    user, logout, notifications, unreadCount,
    markNotificationRead, markAllNotificationsRead, deleteNotification,
    isAiLocked, isPremium, aiCreditsRemaining,
  } = useApp();

  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    if (notifOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  const handleLogout = () => { logout(); navigate('/'); };

  const handleNotifClick = async (n: Notification) => {
    if (!n.read) await markNotificationRead(n._id);
    setNotifOpen(false);
    if (n.link) navigate(n.link);
  };

  const timeAgo = (date: string) => {
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const currentPage = NAV_KEYS.find(n => location.pathname.startsWith(n.href));
  const pageTitle = currentPage ? t(currentPage.key) : 'PlanIt';

  return (
    <div className="min-h-screen bg-neutral-lightest flex">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
            onClick={() => setSidebarOpen(false)} />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside initial={{ x:'-100%' }} animate={{ x:0 }} exit={{ x:'-100%' }}
            transition={{ type:'spring', stiffness:300, damping:30 }}
            className="fixed left-0 top-0 h-full w-72 z-50 flex flex-col shadow-2xl lg:hidden"
            style={{ background:'linear-gradient(180deg, #0f0f0f 0%, #111111 100%)' }}>
            <SidebarContent location={location} user={user} onClose={() => setSidebarOpen(false)}
              onLogout={handleLogout} t={t} isAiLocked={isAiLocked} isPremium={isPremium} aiCreditsRemaining={aiCreditsRemaining} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className={`hidden lg:flex flex-col fixed left-0 top-0 h-full z-30 shadow-xl transition-all duration-300 ${sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-72'}`}
        style={{ background:'linear-gradient(180deg, #0f0f0f 0%, #111111 100%)' }}>
        {!sidebarCollapsed && (
          <SidebarContent location={location} user={user} onClose={() => {}}
            onLogout={handleLogout} t={t} isAiLocked={isAiLocked} isPremium={isPremium} aiCreditsRemaining={aiCreditsRemaining} />
        )}
      </aside>

      {/* Main */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-72'}`}>
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-neutral-200 px-6 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-neutral-100">
              <MenuIcon size={20} />
            </button>
            <button onClick={() => setSidebarCollapsed(p => !p)} className="hidden lg:inline-flex p-2 rounded-xl hover:bg-neutral-100 transition-colors">
              {sidebarCollapsed ? <MenuIcon size={20} /> : <XIcon size={18} />}
            </button>

            <div className="hidden sm:block">
              <h2 className="text-sm font-semibold text-graphite capitalize">{pageTitle}</h2>
              <p className="text-xs text-neutral">Welcome back, {user?.name?.split(' ')[0]}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/events/create" className="hidden sm:flex items-center gap-2 bg-gold text-graphite text-xs font-semibold px-4 py-2.5 rounded-xl hover:opacity-90 transition-opacity">
              <PlusIcon size={14} /> New Event
            </Link>
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button onClick={() => setNotifOpen(p => !p)} className="relative p-2.5 rounded-xl hover:bg-neutral-100 transition-colors">
                <BellIcon size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-gold text-graphite text-[10px] rounded-full flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div initial={{ opacity:0, y:8, scale:0.97 }} animate={{ opacity:1, y:0, scale:1 }} exit={{ opacity:0, y:8, scale:0.97 }}
                    className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-neutral-100 overflow-hidden z-50">
                    <div className="flex justify-between items-center px-4 py-3 border-b">
                      <h3 className="font-semibold text-sm">Notifications</h3>
                      {unreadCount > 0 && (
                        <button onClick={markAllNotificationsRead} className="text-xs text-gold flex items-center gap-1">
                          <CheckIcon size={11} /> Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="text-center py-10 text-sm text-neutral">No notifications yet</div>
                      ) : notifications.map(n => (
                        <div key={n._id} onClick={() => handleNotifClick(n)}
                          className={`flex gap-3 px-4 py-3 border-b hover:bg-neutral-50 cursor-pointer ${!n.read ? 'bg-gold/5' : ''}`}>
                          <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: NOTIF_COLOR[n.type] || '#C9A24A' }} />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold">{n.title}</p>
                            <p className="text-xs text-neutral truncate">{n.message}</p>
                            <p className="text-[10px] text-neutral mt-1">{timeAgo(n.createdAt)}</p>
                          </div>
                          <button onClick={e => { e.stopPropagation(); deleteNotification(n._id); }} className="text-neutral hover:text-red-400 transition-colors">
                            <Trash2Icon size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="w-8 h-8 rounded-full bg-graphite text-white flex items-center justify-center text-xs font-semibold">
              {user?.name?.[0] || 'U'}
            </div>
          </div>
        </header>

        {/* Page */}
        <main className="flex-1 p-6 md:p-8">
          <motion.div key={location.pathname} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}>
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  SIDEBAR CONTENT                                                            */
/* ═══════════════════════════════════════════════════════════════════════════ */
const SidebarContent = ({ location, user, onClose, onLogout, t, isAiLocked, isPremium, aiCreditsRemaining }: any) => {
  const { subscription, cancelSubscription, userSettings } = useApp();
  const [cancelLoading, setCancelLoading] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const navigate = useNavigate();

  const isCancelled = user?.subscriptionCancelled;
  const premiumEnds = user?.premiumEnds;
  const plan = user?.premiumPlan;
  const creditsUsed = isPremium ? 0 : Math.max(0, AI_FREE_CREDITS_TOTAL - (aiCreditsRemaining ?? AI_FREE_CREDITS_TOTAL));
  const credPct = isPremium ? 100 : Math.max(0, Math.min(100, (creditsUsed / AI_FREE_CREDITS_TOTAL) * 100));

  const resetDay = (() => {
    if (!isPremium || !premiumEnds) return null;
    const d = new Date(premiumEnds);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  })();

  const handleCancel = async () => {
    setCancelLoading(true);
    try { await cancelSubscription(); setShowCancelConfirm(false); }
    catch(e) { console.error(e); }
    finally { setCancelLoading(false); }
  };

  return (
    <div className="flex flex-col h-full" style={{ background:'linear-gradient(180deg, #0f0f0f 0%, #111111 100%)' }}>
      {/* Logo */}
      <Link to="/" onClick={onClose} className="px-6 py-5 flex items-center gap-3 border-b" style={{ borderColor:'rgba(255,255,255,0.06)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
          <SparklesIcon size={16} className="text-graphite" />
        </div>
        <motion.span
          animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="font-serif uppercase tracking-[0.3em] text-sm"
          style={{ backgroundImage:'linear-gradient(90deg, #C9A24A, #fff2b3, #C9A24A)', backgroundSize:'200% 200%', WebkitBackgroundClip:'text', color:'transparent' }}>
          PLAN IT
        </motion.span>
      </Link>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV_KEYS.map(item => {
          const Icon = item.icon;
          const active = location.pathname.startsWith(item.href);
          return (
            <Link key={item.href} to={item.href} onClick={onClose}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-200 group relative ${active ? 'text-graphite' : 'text-white/50 hover:text-white/80 hover:bg-white/5'}`}
              style={active ? { background:'linear-gradient(135deg,#C9A24A,#d4aa52)', boxShadow:'0 4px 14px rgba(201,162,74,0.3)' } : {}}>
              {active && <motion.div layoutId="nav-pill" className="absolute inset-0 rounded-xl" style={{ background:'linear-gradient(135deg,#C9A24A,#d4aa52)' }} />}
              <span className="relative z-10 flex items-center gap-3 w-full">
                <Icon size={16} strokeWidth={active ? 2 : 1.5} />
                <span className="text-sm font-medium">{t(item.key)}</span>
                {active && <ChevronRightIcon size={12} className="ml-auto opacity-70" />}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Plan Card */}
      <div className="px-3 pb-2">
        {isPremium ? (
          <div className="rounded-2xl overflow-hidden" style={{ background:'linear-gradient(135deg, rgba(201,162,74,0.12), rgba(201,162,74,0.05))', border:'1px solid rgba(201,162,74,0.25)' }}>
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                    <CrownIcon size={12} className="text-graphite" />
                  </div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    {plan === 'yearly' ? 'Yearly' : plan === 'monthly' ? 'Monthly' : 'Lifetime'} Premium
                  </span>
                </div>
                {!isCancelled && plan !== 'lifetime' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(16,185,129,0.15)', color:'#10B981', border:'1px solid rgba(16,185,129,0.3)' }}>
                    Active
                  </span>
                )}
                {isCancelled && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(239,68,68,0.12)', color:'#f87171', border:'1px solid rgba(239,68,68,0.25)' }}>
                    Cancelled
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 mb-1">
                <SparklesIcon size={11} style={{ color:'#C9A24A' }} />
                <span className="text-[11px] text-white/60">Unlimited AI · All features</span>
              </div>

              {resetDay && (
                <div className="text-[11px] mt-2 flex items-center gap-1.5" style={{ color: isCancelled ? '#f87171' : 'rgba(255,255,255,0.45)' }}>
                  {isCancelled ? (
                    <><XCircleIcon size={11}/> Access until {resetDay}</>
                  ) : (
                    <><RefreshCwIcon size={11}/> Renews {resetDay}</>
                  )}
                </div>
              )}
            </div>

            {/* Cancel / Manage */}
            {plan !== 'lifetime' && (
              <div className="px-4 pb-3">
                {!isCancelled ? (
                  <>
                    {!showCancelConfirm ? (
                      <button onClick={() => setShowCancelConfirm(true)}
                        className="text-[11px] text-white/30 hover:text-red-400 transition-colors w-full text-left mt-1">
                        Cancel subscription
                      </button>
                    ) : (
                      <AnimatePresence>
                        <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                          className="rounded-xl p-3 mt-1" style={{ background:'rgba(239,68,68,0.08)', border:'1px solid rgba(239,68,68,0.2)' }}>
                          <p className="text-[11px] text-white/60 mb-2">Cancel subscription? Access continues until {resetDay}. <strong className="text-white/80">Payments are non-refundable.</strong></p>
                          <div className="flex gap-2">
                            <button onClick={handleCancel} disabled={cancelLoading}
                              className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold text-white transition-all disabled:opacity-50"
                              style={{ background:'rgba(239,68,68,0.3)', border:'1px solid rgba(239,68,68,0.4)' }}>
                              {cancelLoading ? '...' : 'Yes, cancel'}
                            </button>
                            <button onClick={() => setShowCancelConfirm(false)}
                              className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold text-white/60 hover:text-white transition-colors"
                              style={{ background:'rgba(255,255,255,0.06)' }}>
                              Keep it
                            </button>
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </>
                ) : (
                  <button onClick={() => { navigate('/upgrade'); onClose(); }}
                    className="text-[11px] font-semibold transition-colors mt-1" style={{ color:'#C9A24A' }}>
                    Resubscribe →
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          /* FREE PLAN CARD */
          <div className="rounded-2xl overflow-hidden" style={{ background:'linear-gradient(135deg, rgba(255,255,255,0.04), rgba(255,255,255,0.02))', border:'1px solid rgba(255,255,255,0.08)' }}>
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white/60 uppercase tracking-wider">Free Plan</span>
                {isAiLocked ? (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(245,158,11,0.15)', color:'#f59e0b', border:'1px solid rgba(245,158,11,0.3)' }}>
                    AI Locked
                  </span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(16,185,129,0.12)', color:'#10B981', border:'1px solid rgba(16,185,129,0.25)' }}>
                    {creditsUsed} used
                  </span>
                )}
              </div>

              {/* Credit bar */}
              <div className="mb-2">
                <div className="flex justify-between text-[10px] text-white/40 mb-1">
                  <span>AI Credits Used</span>
                  <span>{creditsUsed}/{AI_FREE_CREDITS_TOTAL}</span>
                </div>
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background:'rgba(255,255,255,0.08)' }}>
                  <motion.div className="h-full rounded-full" initial={{ width:0 }}
                    animate={{ width: `${credPct}%` }} transition={{ duration:0.8, ease:'easeOut' }}
                    style={{ background: isAiLocked ? '#f59e0b' : 'linear-gradient(90deg, #C9A24A, #e8c97a)' }} />
                </div>
              </div>

              {/* Auto-refresh notice */}
              {userSettings?.autoAiRefresh && (
                <div className="flex items-center gap-1.5 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[10px] text-white/40">AI auto-refresh on. <Link to="/settings" onClick={onClose} className="underline" style={{ color:'#C9A24A' }}>Turn off</Link></span>
                </div>
              )}

              {isAiLocked ? (
                <Link to="/upgrade" onClick={onClose}
                  className="mt-2 flex items-center gap-2 px-3 py-2.5 rounded-xl text-graphite text-xs font-bold transition-all hover:opacity-90"
                  style={{ background:'linear-gradient(135deg, #C9A24A, #e8c97a)', boxShadow:'0 4px 16px rgba(201,162,74,0.3)' }}>
                  <LockIcon size={12} />
                  <div>
                    <p className="font-bold">Upgrade to Premium</p>
                    <p className="font-normal opacity-70 text-[10px]">Unlimited AI · from $10/mo</p>
                  </div>
                </Link>
              ) : (
                <p className="text-[10px] text-white/35 leading-relaxed">Upgrade anytime for unlimited AI access.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* User / Sign out */}
      <div className="px-3 pb-4 pt-2 border-t" style={{ borderColor:'rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/5 transition-colors group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold text-graphite flex-shrink-0"
            style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{user?.name || 'User'}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isPremium ? (
                <>
                  <CrownIcon size={10} style={{ color:'#C9A24A' }} />
                  <span className="text-[10px] font-medium" style={{ color:'#C9A24A' }}>
                    {isCancelled ? 'Premium (cancelled)' : `${plan === 'yearly' ? 'Yearly' : plan === 'monthly' ? 'Monthly' : 'Lifetime'} Premium`}
                  </span>
                </>
              ) : (
                <span className="text-[10px] text-white/35 uppercase tracking-widest">Free Plan</span>
              )}
            </div>
          </div>
          <button onClick={onLogout} aria-label="Sign out"
            className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100">
            <LogOutIcon size={15} />
          </button>
        </div>
        <button onClick={onLogout}
          className="w-full mt-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs text-white/30 hover:text-red-400 hover:bg-red-500/8 transition-all">
          <LogOutIcon size={13} /> Sign out
        </button>
      </div>
    </div>
  );
};
