import React, { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircleIcon, XCircleIcon, AlertCircleIcon, UsersIcon, ArrowLeftIcon, RefreshCwIcon, SearchIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

type ScanResult = { type:'success'|'already'|'error'; message:string; guest?:any } | null;

export const CheckInPage: React.FC = () => {
  const { eventId } = useParams<{ eventId:string }>();
  const { checkInGuest, getCheckinStats, getGuestsByEvent, getEventById } = useApp();

  const [stats,      setStats]      = useState<any>(null);
  const [result,     setResult]     = useState<ScanResult>(null);
  const [loading,    setLoading]    = useState(false);
  const [guests,     setGuests]     = useState<any[]>([]);
  const [guestsLoaded, setGuestsLoaded] = useState(false);
  const [search,     setSearch]     = useState('');

  const event = eventId ? getEventById(eventId) : undefined;

  const loadStats = useCallback(async () => {
    if (!eventId) return;
    try { const s = await getCheckinStats(eventId); setStats(s); } catch {}
  }, [eventId]);

  const loadGuests = useCallback(async () => {
    if (!eventId) return;
    const g = await getGuestsByEvent(eventId);
    setGuests(g);
    setGuestsLoaded(true);
  }, [eventId]);

  React.useEffect(() => {
    loadStats();
    loadGuests();
  }, [loadStats, loadGuests]);

  const showResult = (r: ScanResult) => {
    setResult(r);
    loadStats();
    setTimeout(() => setResult(null), 4000);
  };

  const handleManualCheckIn = async (guestId: string) => {
    setLoading(true);
    try {
      const res:any = await checkInGuest(guestId);
      showResult({ type:'success', message:`${res.data?.name || 'Guest'} checked in!`, guest:res.data });
      // Update guest in list immediately - no reload needed
      setGuests(p => p.map(g => g._id===guestId ? {...g, checkedIn:true, checkedInAt:new Date().toISOString()} : g));
    } catch(e:any) {
      if (e.message?.includes('already')) showResult({ type:'already', message:'Guest already checked in.' });
      else showResult({ type:'error', message: e.message||'Check-in failed' });
    } finally { setLoading(false); }
  };

  const filteredGuests = guests.filter(g =>
    !search || g.name?.toLowerCase().includes(search.toLowerCase()) || g.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="mb-6">
        <Link to={`/events/${eventId}`} className="flex items-center gap-2 text-neutral hover:text-graphite text-sm mb-4 group transition-colors">
          <ArrowLeftIcon size={14} className="group-hover:-translate-x-1 transition-transform"/> Back to Event
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald animate-pulse"/>
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald">Live Check-In</span>
            </div>
            <h1 className="font-serif text-3xl text-graphite">{event?.title || 'Event Check-In'}</h1>
            <p className="text-neutral text-sm mt-1">Search guests and check them in. QR code scanning updates here automatically.</p>
          </div>
          <button onClick={() => { loadStats(); loadGuests(); }} className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-neutral-200 text-neutral text-xs hover:border-gold/50 hover:text-gold transition-all">
            <RefreshCwIcon size={13}/> Refresh
          </button>
        </div>
      </motion.div>

      {/* Live Stats */}
      {stats && (
        <motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { l:'Invited',     v:stats.total,     c:'#6B7280', bg:'bg-neutral-50'  },
            { l:'Confirmed',   v:stats.accepted,  c:'#10B981', bg:'bg-emerald/5'   },
            { l:'Checked In',  v:stats.checkedIn, c:'#C9A24A', bg:'bg-gold/5'      },
            { l:'Absent',      v:stats.absent,    c:'#f87171', bg:'bg-red-50'      },
            { l:'Pending',     v:stats.pending,   c:'#a78bfa', bg:'bg-purple-50'   },
          ].map(s=>(
            <div key={s.l} className={`${s.bg} rounded-2xl border border-neutral-100 p-4 text-center`}>
              <p className="font-serif text-2xl md:text-3xl" style={{color:s.c}}>{s.v}</p>
              <p className="text-xs text-neutral mt-1">{s.l}</p>
            </div>
          ))}
        </motion.div>
      )}

      {/* Progress bar */}
      {stats && stats.accepted > 0 && (
        <div className="mb-6 bg-white rounded-2xl border border-neutral-100 p-4">
          <div className="flex justify-between text-xs mb-2 text-neutral">
            <span>Attendance Progress</span>
            <span className="font-semibold text-graphite">{stats.checkedIn}/{stats.accepted} confirmed guests checked in</span>
          </div>
          <div className="h-3 bg-neutral-100 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full" initial={{width:0}} animate={{width:`${stats.accepted>0?(stats.checkedIn/stats.accepted)*100:0}%`}} transition={{duration:.8}} style={{background:'linear-gradient(90deg,#C9A24A,#10B981)'}}/>
          </div>
          <p className="text-xs text-neutral mt-1.5 text-right">{stats.accepted>0?Math.round((stats.checkedIn/stats.accepted)*100):0}% attendance</p>
        </div>
      )}

      {/* Scan Result Toast */}
      <AnimatePresence>
        {result && (
          <motion.div initial={{opacity:0,y:-16,scale:.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,scale:.95}}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-6 py-4 rounded-2xl shadow-xl text-white font-medium text-sm flex items-center gap-3 min-w-[280px] justify-center"
            style={{background: result.type==='success'?'#10B981':result.type==='already'?'#C9A24A':'#ef4444'}}>
            {result.type==='success'&&<CheckCircleIcon size={18}/>}
            {result.type==='already'&&<AlertCircleIcon size={18}/>}
            {result.type==='error'&&<XCircleIcon size={18}/>}
            {result.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Guest List - single tab */}
      <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-neutral-100">
          <div className="w-8 h-8 rounded-xl bg-gold/10 flex items-center justify-center">
            <UsersIcon size={16} className="text-gold"/>
          </div>
          <h3 className="font-serif text-lg text-graphite">Guest List</h3>
          <span className="ml-auto text-xs text-neutral">{guests.filter(g=>g.checkedIn).length}/{guests.length} checked in</span>
        </div>

        <div className="p-4 border-b border-neutral-100">
          <div className="relative">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or email…"
              className="w-full pl-9 pr-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
          </div>
        </div>

        <div className="divide-y divide-neutral-50 max-h-[600px] overflow-y-auto">
          {!guestsLoaded ? (
            <div className="flex items-center justify-center py-12">
              <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}}
                className="w-6 h-6 border-2 border-neutral-200 rounded-full" style={{borderTopColor:'#C9A24A'}}/>
            </div>
          ) : filteredGuests.length === 0 ? (
            <div className="text-center py-12 text-neutral text-sm">No guests found.</div>
          ) : filteredGuests.map(g => (
            <motion.div key={g._id} layout
              className="flex items-center gap-3 px-5 py-3.5 hover:bg-neutral-50 transition-colors"
              style={{background:g.checkedIn?'rgba(16,185,129,0.03)':'white'}}>
              <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                style={{background:g.checkedIn?'#10B981':g.status==='accepted'?'#C9A24A':'#9CA3AF'}}>
                {g.name[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-graphite">{g.name}</p>
                <p className="text-xs text-neutral truncate">{g.status} · {g.email||g.phone||'—'}</p>
              </div>
              <div className="flex-shrink-0 text-right">
                {g.checkedIn ? (
                  <div>
                    <span className="flex items-center gap-1 text-xs font-medium text-emerald">
                      <CheckCircleIcon size={11}/> In
                    </span>
                    {g.checkedInAt && (
                      <span className="text-[10px] text-neutral block">
                        {new Date(g.checkedInAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
                      </span>
                    )}
                  </div>
                ) : (
                  <button onClick={()=>handleManualCheckIn(g._id)} disabled={loading}
                    className="text-xs px-3 py-1.5 rounded-lg font-medium transition-all disabled:opacity-50"
                    style={{background:'rgba(201,162,74,0.12)',color:'#C9A24A'}}>
                    Check In
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
