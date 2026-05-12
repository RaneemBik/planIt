import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BellIcon, GlobeIcon, ShieldIcon, Trash2Icon, CheckIcon,
  LockIcon, SaveIcon, EyeIcon, EyeOffIcon, UserIcon,
  MapPinIcon, CheckCircleIcon, CreditCardIcon, SparklesIcon
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useApp, AI_FREE_CREDITS_TOTAL } from '../../contexts/AppContext';
import { useNavigate, useSearchParams } from 'react-router-dom';

const TOGGLE_SECTIONS = [
  {
    title: 'Notifications', icon: BellIcon,
    items: [
      { key: 'push',      label: 'Push Notifications', desc: 'In-app alerts for event updates and reminders' },
      { key: 'email',     label: 'Email Alerts',        desc: 'Get notified via email for important milestones' },
      { key: 'whatsapp',  label: 'WhatsApp Invitations',desc: 'Send guest invites directly via WhatsApp' },
      { key: 'rsvp',      label: 'RSVP Updates',        desc: 'Alert when a guest responds to your invitation' },
    ],
  },
  {
    title: 'Appearance', icon: GlobeIcon,
    items: [
      { key: 'animations', label: 'Animations',  desc: 'Enable smooth transitions and micro-animations' },
    ],
  },
  {
    title: 'AI Assistant', icon: ShieldIcon,
    items: [
      { key: 'ai',             label: 'AI Insights',              desc: 'Enable AI-powered event analysis and suggestions' },
      { key: 'risks',          label: 'Risk Alerts',               desc: 'Get notified when AI detects planning issues' },
      { key: 'budget',         label: 'Budget Threshold Alerts',   desc: 'Warn when spending approaches budget limit' },
      { key: 'checklist',      label: 'Auto Checklist',            desc: 'Generate checklists automatically on event creation' },
      { key: 'autoAiRefresh',  label: 'Auto AI Re-check on Reload', desc: 'Automatically refresh AI analysis when you revisit an event (uses 1 credit). Turn off to save credits.' },
    ],
  },
];

const ToggleSwitch = ({ on, onToggle }: { on: boolean; onToggle: () => void }) => (
  <button onClick={onToggle}
    className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${on ? 'bg-gold' : 'bg-neutral-200'}`}>
    <motion.div animate={{ x: on ? 20 : 2 }} transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"/>
  </button>
);

const Toast = ({ msg, ok }: { msg: string; ok?: boolean }) => (
  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
    className="fixed top-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-medium"
    style={{ background: ok !== false ? '#10B981' : '#ef4444' }}>
    {ok !== false ? <CheckCircleIcon size={15}/> : null}
    {msg}
  </motion.div>
);

export const SettingsPage: React.FC = () => {
  const { language, toggleLanguage } = useLanguage();
  const { userSettings, saveUserSettings, changePassword, user, isPremium, isAiLocked, subscription, aiCreditsUsed, aiCreditsRemaining } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [pwForm,    setPwForm]    = useState({ current: '', newPw: '', confirm: '' });
  const [showPw,    setShowPw]    = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  const [locForm,    setLocForm]    = useState({ country: (user as any)?.country || '', city: (user as any)?.city || '' });
  const [locLoading, setLocLoading] = useState(false);

  const [toast, setToast] = useState<{ msg: string; ok?: boolean } | null>(null);
  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const toggle = (key: string) => {
    saveUserSettings({ [key]: !userSettings[key as keyof typeof userSettings] });
    showToast('Setting saved');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwForm.current || !pwForm.newPw) { showToast('Please fill in all fields', false); return; }
    if (pwForm.newPw !== pwForm.confirm)  { showToast('New passwords do not match', false); return; }
    if (pwForm.newPw.length < 6)          { showToast('Password must be at least 6 characters', false); return; }
    setPwLoading(true);
    try {
      await changePassword(pwForm.current, pwForm.newPw);
      setPwForm({ current: '', newPw: '', confirm: '' });
      showToast('Password changed successfully');
    } catch(e: any) {
      showToast(e.message || 'Failed to change password', false);
    } finally { setPwLoading(false); }
  };

  const handleSaveLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocLoading(true);
    try {
      saveUserSettings({ country: locForm.country, city: locForm.city } as any);
      localStorage.setItem('planit_user_location', JSON.stringify({ country: locForm.country, city: locForm.city }));
      showToast('Location saved — AI suggestions will now be location-aware');
    } catch(e: any) {
      showToast(e.message || 'Failed to save', false);
    } finally { setLocLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <AnimatePresence>{toast && <Toast msg={toast.msg} ok={toast.ok}/>}</AnimatePresence>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl md:text-4xl text-graphite mb-2">Settings</h1>
        <p className="text-neutral text-sm mb-8">Manage your preferences and account</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main settings toggles */}
          <div className="lg:col-span-2 space-y-5">
            {TOGGLE_SECTIONS.map((section, si) => {
              const Icon = section.icon;
              return (
                <motion.div key={section.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: si * 0.08 }}
                  className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
                  <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                    <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                      <Icon size={16} strokeWidth={1.5} className="text-gold"/>
                    </div>
                    <h3 className="font-serif text-lg text-graphite">{section.title}</h3>
                  </div>
                  <div className="divide-y divide-neutral-100">
                    {section.items.map(item => (
                      <div key={item.key} className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-neutral-lightest transition-colors">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-graphite">{item.label}</p>
                          <p className="text-xs text-neutral mt-0.5">{item.desc}</p>
                        </div>
                        <ToggleSwitch on={!!userSettings[item.key as keyof typeof userSettings]} onToggle={() => toggle(item.key)}/>
                      </div>
                    ))}
                  </div>
                </motion.div>
              );
            })}

            {/* Change Password */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                  <LockIcon size={16} strokeWidth={1.5} className="text-gold"/>
                </div>
                <h3 className="font-serif text-lg text-graphite">Change Password</h3>
              </div>
              <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                {[
                  { k: 'current', label: 'Current Password' },
                  { k: 'newPw',   label: 'New Password' },
                  { k: 'confirm', label: 'Confirm New Password' },
                ].map(({ k, label }) => (
                  <div key={k}>
                    <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">{label}</label>
                    <div className="relative">
                      <input type={showPw ? 'text' : 'password'}
                        value={(pwForm as any)[k]}
                        onChange={e => setPwForm(p => ({ ...p, [k]: e.target.value }))}
                        className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all pr-10"
                        placeholder="••••••••"/>
                      {k === 'current' && (
                        <button type="button" onClick={() => setShowPw(p => !p)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral hover:text-graphite transition-colors">
                          {showPw ? <EyeOffIcon size={15}/> : <EyeIcon size={15}/>}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button type="submit" disabled={pwLoading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-graphite disabled:opacity-60 transition-all hover:shadow-gold"
                  style={{ background: '#C9A24A' }}>
                  {pwLoading ? 'Updating…' : <><SaveIcon size={13}/> Update Password</>}
                </button>
              </form>
            </motion.div>

            {/* Location for AI */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                  <MapPinIcon size={16} strokeWidth={1.5} className="text-gold"/>
                </div>
                <div>
                  <h3 className="font-serif text-lg text-graphite">Location</h3>
                  <p className="text-xs text-neutral">Used by AI for locally-relevant event suggestions</p>
                </div>
              </div>
              <form onSubmit={handleSaveLocation} className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Country</label>
                    <input value={locForm.country} onChange={e => setLocForm(p => ({ ...p, country: e.target.value }))}
                      placeholder="e.g. Lebanon"
                      className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">City</label>
                    <input value={locForm.city} onChange={e => setLocForm(p => ({ ...p, city: e.target.value }))}
                      placeholder="e.g. Sidon"
                      className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 rounded-xl mb-4" style={{ background: 'rgba(201,162,74,0.06)', border: '1px solid rgba(201,162,74,0.2)' }}>
                  <ShieldIcon size={13} className="text-gold flex-shrink-0 mt-0.5"/>
                  <p className="text-xs text-neutral leading-relaxed">
                    Your location helps the AI generate realistic, locally-appropriate event budgets, venue suggestions, and planning advice based on your local market standards.
                  </p>
                </div>
                <button type="submit" disabled={locLoading}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-graphite disabled:opacity-60 transition-all hover:shadow-gold"
                  style={{ background: '#C9A24A' }}>
                  {locLoading ? 'Saving…' : <><SaveIcon size={13}/> Save Location</>}
                </button>
              </form>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Language */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                  <GlobeIcon size={16} strokeWidth={1.5} className="text-gold"/>
                </div>
                <h3 className="font-serif text-lg text-graphite">Language</h3>
              </div>
              <div className="p-4 space-y-2">
                {[{ code: 'en', label: 'English' }, { code: 'ar', label: 'العربية' }].map(lang => (
                  <button key={lang.code} onClick={toggleLanguage}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all border ${language === lang.code ? 'bg-gold/10 border-gold/30 text-graphite font-medium' : 'border-transparent hover:bg-neutral-lightest text-neutral hover:text-graphite'}`}>
                    <span className="font-semibold text-xs w-6 text-center" style={{ color: language === lang.code ? '#C9A24A' : undefined }}>
                      {lang.code.toUpperCase()}
                    </span>
                    <span>{lang.label}</span>
                    {language === lang.code && <CheckIcon size={14} className="ml-auto text-gold"/>}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Premium / Billing */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                  <CreditCardIcon size={16} strokeWidth={1.5} className="text-gold"/>
                </div>
                <h3 className="font-serif text-lg text-graphite">Plan</h3>
              </div>
              <div className="p-5">
                {isPremium ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'rgba(201,162,74,0.08)', border: '1px solid rgba(201,162,74,0.2)' }}>
                      <div className="w-9 h-9 rounded-xl bg-gold/15 flex items-center justify-center flex-shrink-0">
                        <SparklesIcon size={16} className="text-gold"/>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-graphite">Premium Active</p>
                        <p className="text-xs text-neutral capitalize">{subscription.plan} plan</p>
                      </div>
                    </div>
                    <p className="text-xs text-neutral">All AI features are unlocked.</p>
                    {subscription.endDate && (
                      <p className="text-xs text-neutral">Renews: {new Date(subscription.endDate).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })}</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-graphite font-semibold">Free Plan</p>
                      {isAiLocked && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-amber-50 text-amber-600 border border-amber-200">AI Locked</span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-neutral">
                        <span>AI credits used</span>
                        <span>{aiCreditsUsed} / {AI_FREE_CREDITS_TOTAL}</span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${Math.min((aiCreditsUsed / AI_FREE_CREDITS_TOTAL) * 100, 100)}%`, background: aiCreditsUsed >= AI_FREE_CREDITS_TOTAL ? '#f59e0b' : '#C9A24A' }}/>
                      </div>
                    </div>
                    <p className="text-xs text-neutral leading-relaxed">{aiCreditsRemaining !== null ? `${aiCreditsRemaining} of ${AI_FREE_CREDITS_TOTAL} AI credits remaining.` : ''} Upgrade to unlock unlimited AI for all events.</p>
                    <div className="space-y-2">
                      <button
                        onClick={() => navigate('/upgrade?plan=monthly')}
                        className="w-full py-2.5 rounded-xl text-sm font-semibold text-graphite transition-all hover:shadow-gold"
                        style={{ background: '#C9A24A' }}>
                        Monthly – $10/mo
                      </button>
                      <button
                        onClick={() => navigate('/upgrade?plan=yearly')}
                        className="w-full py-2.5 rounded-xl text-sm font-semibold border border-gold/40 text-gold hover:bg-gold/5 transition-all">
                        Yearly – $100/yr
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Account info */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
                <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
                  <UserIcon size={16} strokeWidth={1.5} className="text-gold"/>
                </div>
                <h3 className="font-serif text-lg text-graphite">Account</h3>
              </div>
              <div className="p-5 space-y-3">
                <div className="p-3 rounded-xl bg-neutral-lightest">
                  <p className="text-[10px] text-neutral uppercase tracking-widest mb-0.5">Name</p>
                  <p className="text-sm font-medium text-graphite">{user?.name || '—'}</p>
                </div>
                <div className="p-3 rounded-xl bg-neutral-lightest">
                  <p className="text-[10px] text-neutral uppercase tracking-widest mb-0.5">Email</p>
                  <p className="text-sm font-medium text-graphite truncate">{user?.email || '—'}</p>
                </div>
                <p className="text-xs text-neutral pt-1">
                  Update your name and email from the <a href="/profile" className="text-gold hover:underline">Profile page</a>.
                </p>
              </div>
            </motion.div>

            {/* Danger zone */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
              className="bg-white rounded-2xl border border-red-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-red-100">
                <h3 className="font-serif text-lg text-red-400">Danger Zone</h3>
                <p className="text-xs text-neutral mt-0.5">These actions are irreversible</p>
              </div>
              <div className="p-4">
                <button className="w-full flex items-center justify-center gap-2 py-3 border border-red-200 text-red-400 text-sm rounded-xl hover:bg-red-50 transition-all">
                  <Trash2Icon size={14}/> Delete Account
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
