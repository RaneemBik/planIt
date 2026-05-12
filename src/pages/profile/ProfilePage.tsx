import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { EditIcon, SaveIcon, XIcon, LogOutIcon, CalendarIcon, UsersIcon, WalletIcon, ZapIcon, CheckCircleIcon, ArrowRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';

export const ProfilePage: React.FC = () => {
  const { user, events, logout, getGuestsByEvent, updateProfile } = useApp();
  const navigate  = useNavigate();
  const [editing,    setEditing]    = useState(false);
  const [form,       setForm]       = useState({ name: user?.name || '', email: user?.email || '' });
  const [guestCount, setGuestCount] = useState(0);
  const [saving,     setSaving]     = useState(false);
  const [toast,      setToast]      = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const handleLogout = () => { logout(); navigate('/'); };

  useEffect(() => {
    setForm({ name: user?.name || '', email: user?.email || '' });
  }, [user]);

  useEffect(() => {
    const loadGuests = async () => {
      if (!events.length) { setGuestCount(0); return; }
      try {
        const lists = await Promise.all(events.map(ev => getGuestsByEvent(ev._id)));
        setGuestCount(lists.reduce((sum, list) => sum + list.length, 0));
      } catch { setGuestCount(0); }
    };
    loadGuests();
  }, [events.length]);

  const handleSave = async () => {
    if (!form.name.trim()) { showToast('Name cannot be empty'); return; }
    setSaving(true);
    try {
      await updateProfile({ name: form.name.trim(), email: form.email.trim() });
      setEditing(false);
      showToast('Profile updated successfully');
    } catch(e: any) { showToast(e.message || 'Failed to update'); }
    finally { setSaving(false); }
  };

  const stats = [
    { label: 'Total Events', val: events.length,                                              icon: ZapIcon,      color: '#C9A24A' },
    { label: 'Upcoming',     val: events.filter(e => new Date(e.date) >= new Date()).length,   icon: CalendarIcon, color: '#10B981' },
    { label: 'Total Guests', val: guestCount,                                                  icon: UsersIcon,    color: '#a78bfa' },
    { label: 'Budget Total', val: `$${events.reduce((s,e)=>s+e.budget,0).toLocaleString()}`,   icon: WalletIcon,   color: '#f87171' },
  ];

  const TYPE_COLORS: Record<string,string> = { wedding:'#C9A24A', birthday:'#a78bfa', party:'#f87171', meeting:'#10B981' };

  return (
    <div className="max-w-5xl mx-auto">
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity:0,y:-8 }} animate={{ opacity:1,y:0 }} exit={{ opacity:0 }}
            className="fixed top-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl shadow-xl text-white text-sm font-medium"
            style={{ background:'#10B981' }}>
            <CheckCircleIcon size={15}/> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
        <h1 className="font-serif text-3xl md:text-4xl text-graphite mb-8">Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile card */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-7 flex flex-col items-center text-center">
            <div className="relative mb-5">
              <div className="w-24 h-24 rounded-full bg-graphite flex items-center justify-center text-white font-serif text-4xl border-4 border-gold/30">
                {form.name[0]?.toUpperCase() || 'U'}
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-emerald rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-white"/>
              </div>
            </div>

            {editing ? (
              <div className="w-full space-y-3">
                {[{k:'name',label:'Name',type:'text'},{k:'email',label:'Email',type:'email'}].map(({k,label,type}) => (
                  <div key={k} className="text-left">
                    <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-1.5 block">{label}</label>
                    <input type={type} value={(form as any)[k]} onChange={e => setForm(p=>({...p,[k]:e.target.value}))}
                      className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <button onClick={handleSave} disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 py-3 bg-gold hover:bg-gold-dark text-graphite text-sm font-semibold rounded-xl transition-all disabled:opacity-60">
                    <SaveIcon size={14}/> {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button onClick={() => { setEditing(false); setForm({ name: user?.name||'', email: user?.email||'' }); }}
                    className="flex-1 flex items-center justify-center gap-2 py-3 border border-neutral-200 text-neutral text-sm rounded-xl hover:border-graphite transition-all">
                    <XIcon size={14}/> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-2xl text-graphite mb-1">{form.name}</h2>
                <p className="text-neutral text-sm mb-1">{form.email}</p>
                <span className="inline-block text-xs text-emerald bg-emerald/10 px-3 py-1 rounded-full mb-5">Active Planner</span>
                <div className="w-full space-y-3">
                  <button onClick={() => setEditing(true)}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-neutral-200 text-sm text-graphite font-medium rounded-xl hover:border-gold hover:text-gold transition-all">
                    <EditIcon size={14}/> Edit Profile
                  </button>
                  <Link to="/settings"
                    className="w-full flex items-center justify-center gap-2 py-3 border border-neutral-200 text-sm text-graphite font-medium rounded-xl hover:border-gold hover:text-gold transition-all">
                    Change Password
                  </Link>
                  <button onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 py-3 border border-red-100 text-sm text-red-400 rounded-xl hover:bg-red-50 transition-all">
                    <LogOutIcon size={14}/> Sign Out
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Stats + events */}
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {stats.map(({ label, val, icon: Icon, color }) => (
                <div key={label} className="bg-white rounded-2xl border border-neutral-100 p-5 text-center">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: color+'18' }}>
                    <Icon size={17} strokeWidth={1.5} style={{ color }}/>
                  </div>
                  <p className="font-serif text-2xl text-graphite mb-0.5">{val}</p>
                  <p className="text-xs text-neutral">{label}</p>
                </div>
              ))}
            </div>

            {/* Recent events */}
            <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100">
                <h3 className="font-serif text-lg text-graphite">Recent Events</h3>
                <Link to="/events" className="text-xs text-gold hover:text-gold-dark flex items-center gap-1 transition-colors">
                  View all <ArrowRightIcon size={11}/>
                </Link>
              </div>
              <div className="divide-y divide-neutral-50">
                {events.slice(0,5).length === 0 ? (
                  <div className="text-center py-10">
                    <p className="text-neutral text-sm">No events yet.</p>
                    <Link to="/events/create" className="text-gold text-xs mt-2 block hover:underline">Create your first event</Link>
                  </div>
                ) : events.slice(0,5).map(ev => (
                  <Link key={ev._id} to={`/events/${ev._id}`}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-neutral-lightest transition-colors group">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: (TYPE_COLORS[ev.type]||'#C9A24A')+'18' }}>
                      <ZapIcon size={16} strokeWidth={1.5} style={{ color: TYPE_COLORS[ev.type]||'#C9A24A' }}/>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-graphite truncate">{ev.title}</p>
                      <p className="text-xs text-neutral mt-0.5">
                        {new Date(ev.date).toLocaleDateString()} · {ev.location}
                      </p>
                    </div>
                    <ArrowRightIcon size={13} className="text-neutral group-hover:text-gold transition-colors flex-shrink-0"/>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
