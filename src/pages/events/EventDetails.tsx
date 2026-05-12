import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon, CalendarIcon, MapPinIcon, UsersIcon, WalletIcon,
  SparklesIcon, CheckSquareIcon, Trash2Icon, AlertTriangleIcon,
  TrendingUpIcon, ZapIcon, LayoutGridIcon, ClockIcon, ScanIcon, CheckIcon
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { GuestsTab }    from '../guests/GuestsTab';
import { BudgetTab }    from '../budget/BudgetTab';
import { ChecklistTab } from '../checklist/ChecklistTab';
import { AITab }        from '../ai/AITab';
import { SeatingTab }   from '../seating/SeatingTab';
import { TimelineTab }  from '../timeline/TimelineTab';

const TABS = [
  { key:'overview',  label:'Overview',  icon:CalendarIcon    },
  { key:'guests',    label:'Guests',    icon:UsersIcon       },
  { key:'seating',   label:'Seating',   icon:LayoutGridIcon  },
  { key:'timeline',  label:'Timeline',  icon:ClockIcon       },
  { key:'budget',    label:'Budget',    icon:WalletIcon      },
  { key:'checklist', label:'Checklist', icon:CheckSquareIcon },
  { key:'ai',        label:'AI',        icon:SparklesIcon    },
];

const TYPE_COLORS: Record<string,string> = {
  wedding:'#C9A24A', birthday:'#a78bfa', party:'#f87171', meeting:'#10B981'
};

export const EventDetails: React.FC = () => {
  const { id } = useParams<{id:string}>();
  const { getEventById, fetchEvents, deleteEvent, updateEvent, getEventStats, analyzeEvent, getCachedAnalysis } = useApp();
  const navigate = useNavigate();
  const [tab,    setTab]    = useState('overview');
  const [stats,  setStats]  = useState<any>(null);
  const [aiData, setAiData] = useState<any>(null);
  const [event,  setEvent]  = useState(id ? getEventById(id!) : undefined);
  const [toast,  setToast]  = useState('');

  // Editable fields
  const [editingGuests, setEditingGuests] = useState(false);
  const [editingBudget, setEditingBudget] = useState(false);
  const [guestInput, setGuestInput]       = useState('');
  const [budgetInput, setBudgetInput]     = useState('');
  const [saving, setSaving]               = useState(false);
  const [showAiWarning, setShowAiWarning] = useState<'guests'|'budget'|null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  useEffect(() => {
    const init = async () => {
      if (!event) await fetchEvents();
      if (!id) return;
      // Use getCachedAnalysis (FREE) for initial load — no credit deduction
      const [sR, aR] = await Promise.allSettled([getEventStats(id), getCachedAnalysis(id)]);
      if (sR.status==='fulfilled') setStats(sR.value);
      if (aR.status==='fulfilled') setAiData(aR.value);
    };
    init();
  }, [id]);

  useEffect(() => { if (id) setEvent(getEventById(id)); }, [id, getEventById]);

  const handleDelete = async () => {
    if (!event) return;
    try { await deleteEvent(event._id); navigate('/events'); }
    catch(e:any) { console.error(e.message); }
  };

  const handleSaveField = async (field: 'guestCount'|'budget') => {
    if (!event) return;
    setSaving(true);
    try {
      const val = field === 'guestCount' ? parseInt(guestInput) : parseInt(budgetInput);
      if (isNaN(val) || val < 0) return;
      await updateEvent(event._id, { [field]: val });
      // Reload event
      await fetchEvents();
      const updated = getEventById(event._id);
      if (updated) setEvent(updated);
      // Refresh AI with paid call (user explicitly triggered this by changing numbers)
      const newAi = await analyzeEvent(event._id);
      setAiData(newAi);
      showToast(`${field === 'guestCount' ? 'Guests' : 'Budget'} updated and AI analysis regenerated`);
    } catch(e:any) { showToast('Update failed: ' + e.message); }
    finally {
      setSaving(false);
      setEditingGuests(false);
      setEditingBudget(false);
      setShowAiWarning(null);
    }
  };

  const openEdit = (field: 'guests'|'budget') => {
    if (field === 'guests') {
      setGuestInput(String(event?.guestCount || 0));
      setShowAiWarning('guests');
    } else {
      setBudgetInput(String(event?.budget || 0));
      setShowAiWarning('budget');
    }
  };

  if (!event) return (
    <div className="flex items-center justify-center py-20">
      <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}}
        className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{borderTopColor:'#C9A24A'}}/>
    </div>
  );

  const color = TYPE_COLORS[event.type]||'#C9A24A';

  return (
    <div className="max-w-7xl mx-auto">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity:0, y:-16 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl text-sm font-medium text-white shadow-xl"
            style={{ background:'#10B981' }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI warning modal */}
      <AnimatePresence>
        {showAiWarning && (
          <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
            <motion.div initial={{ scale:0.93, y:20 }} animate={{ scale:1, y:0 }} exit={{ scale:0.93, y:20 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background:'rgba(201,162,74,0.1)' }}>
                  <SparklesIcon size={20} className="text-gold"/>
                </div>
                <div>
                  <h3 className="font-semibold text-graphite">Edit {showAiWarning === 'guests' ? 'Guest Count' : 'Budget'}</h3>
                  <p className="text-xs text-neutral">AI will regenerate analysis</p>
                </div>
              </div>
              <div className="p-3 rounded-xl mb-4" style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.2)' }}>
                <p className="text-xs text-amber-700 leading-relaxed">
                  <strong>⚠ Note:</strong> Changing {showAiWarning === 'guests' ? 'guest count' : 'budget'} will trigger AI re-analysis and use <strong>1 AI credit</strong>.
                </p>
              </div>
              <label className="text-xs font-semibold text-graphite uppercase tracking-widest block mb-2">
                New {showAiWarning === 'guests' ? 'Guest Count' : 'Budget (USD)'}
              </label>
              <div className="relative mb-4">
                {showAiWarning === 'guests'
                  ? <UsersIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral"/>
                  : <WalletIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral"/>
                }
                <input type="number"
                  value={showAiWarning === 'guests' ? guestInput : budgetInput}
                  onChange={e => showAiWarning === 'guests' ? setGuestInput(e.target.value) : setBudgetInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"
                  autoFocus/>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleSaveField(showAiWarning === 'guests' ? 'guestCount' : 'budget')} disabled={saving}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-graphite transition-all hover:shadow-gold disabled:opacity-50"
                  style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                  {saving ? 'Saving…' : 'Save & Regenerate AI'}
                </button>
                <button onClick={() => setShowAiWarning(null)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-neutral border border-neutral-200 hover:bg-neutral-50 transition-all">
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}}>
        <Link to="/events" className="flex items-center gap-2 text-neutral hover:text-graphite text-sm mb-6 group transition-colors">
          <ArrowLeftIcon size={14} className="group-hover:-translate-x-1 transition-transform"/> Events
        </Link>

        <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden mb-5">
          <div className="h-1.5" style={{background:`linear-gradient(90deg,${color},${color}60)`}}/>
          <div className="p-6 md:p-8 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1 min-w-0">
              <span className="inline-block text-xs px-3 py-1 rounded-full capitalize font-semibold mb-3"
                style={{background:color+'18',color}}>{event.type}</span>
              <h1 className="font-serif text-2xl md:text-3xl text-graphite mb-4">{event.title}</h1>
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-1.5 text-neutral text-sm">
                  <CalendarIcon size={14} strokeWidth={1.5}/><span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral text-sm">
                  <MapPinIcon size={14} strokeWidth={1.5}/><span>{event.location}</span>
                </div>
                {/* Editable guests */}
                <button onClick={() => openEdit('guests')}
                  className="flex items-center gap-1.5 text-sm group px-2 py-0.5 rounded-lg hover:bg-gold/8 hover:text-gold transition-all"
                  title="Click to edit guest count">
                  <UsersIcon size={14} strokeWidth={1.5} className="text-neutral group-hover:text-gold transition-colors"/>
                  <span className="text-neutral group-hover:text-gold transition-colors">{event.guestCount} guests</span>
                  <span className="text-[10px] text-neutral/50 group-hover:text-gold/70 transition-colors">✎</span>
                </button>
                {/* Editable budget */}
                <button onClick={() => openEdit('budget')}
                  className="flex items-center gap-1.5 text-sm group px-2 py-0.5 rounded-lg hover:bg-gold/8 hover:text-gold transition-all"
                  title="Click to edit budget">
                  <WalletIcon size={14} strokeWidth={1.5} className="text-neutral group-hover:text-gold transition-colors"/>
                  <span className="text-neutral group-hover:text-gold transition-colors">${event.budget.toLocaleString()}</span>
                  <span className="text-[10px] text-neutral/50 group-hover:text-gold/70 transition-colors">✎</span>
                </button>
              </div>
            </div>
            <div className="flex gap-3 flex-wrap items-start">
              {[
                {label:'Confirmed',  val:stats?.guests?.accepted??'…', color:'#10B981'},
                {label:'Tasks done', val:stats?`${stats.checklist?.done}/${stats.checklist?.total}`:'…', color:'#a78bfa'},
                {label:'Budget',     val:`$${event.budget.toLocaleString()}`, color},
              ].map(s=>(
                <div key={s.label} className="text-center p-3 rounded-xl bg-neutral-lightest min-w-[80px]">
                  <p className="font-serif text-xl" style={{color:s.color}}>{s.val}</p>
                  <p className="text-xs text-neutral mt-0.5">{s.label}</p>
                </div>
              ))}
              {/* Check-In button */}
              <Link to={`/checkin/${event._id}`}
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold border border-emerald/30 text-emerald hover:bg-emerald/5 transition-all">
                <ScanIcon size={14}/> Check-In
              </Link>
              <button onClick={handleDelete} className="p-3 rounded-xl border border-red-100 text-red-400 hover:bg-red-50 transition-colors">
                <Trash2Icon size={16} strokeWidth={1.5}/>
              </button>
            </div>
          </div>

          {/* AI Summary bar */}
          {aiData&&(
            <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} transition={{duration:.4}}
              className="border-t border-neutral-100 px-6 md:px-8 py-4" style={{background:'rgba(201,162,74,0.03)'}}>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2">
                  <SparklesIcon size={13} style={{color:'#C9A24A'}}/>
                  <span className="text-xs font-semibold uppercase tracking-widest" style={{color:'#C9A24A'}}>AI Score</span>
                  <span className="font-serif text-base font-bold ml-1"
                    style={{color:aiData.score>=80?'#10B981':aiData.score>=60?'#C9A24A':'#ef4444'}}>
                    {aiData.score}/100
                  </span>
                </div>
                {aiData.topPriority&&(
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <ZapIcon size={13} className="text-neutral flex-shrink-0"/>
                    <span className="text-xs text-graphite/70 truncate"><strong>Top priority:</strong> {aiData.topPriority}</span>
                  </div>
                )}
                {aiData.warnings?.length>0&&(
                  <div className="flex items-center gap-1.5">
                    <AlertTriangleIcon size={12} style={{color:aiData.riskLevel==='high'?'#ef4444':aiData.riskLevel==='medium'?'#C9A24A':'#60a5fa'}}/>
                    <span className="text-xs" style={{color:aiData.riskLevel==='high'?'#ef4444':aiData.riskLevel==='medium'?'#C9A24A':'#60a5fa'}}>
                      {aiData.warnings.length} risk{aiData.warnings.length>1?'s':''} detected
                    </span>
                  </div>
                )}
                {aiData.suggestions?.length>0&&(
                  <div className="flex items-center gap-1.5">
                    <TrendingUpIcon size={12} className="text-emerald"/>
                    <span className="text-xs text-emerald">{aiData.suggestions.length} suggestions</span>
                  </div>
                )}
                <button onClick={()=>setTab('ai')}
                  className="ml-auto text-xs px-3 py-1.5 rounded-lg font-medium transition-all"
                  style={{background:'rgba(201,162,74,0.12)',color:'#C9A24A'}}>
                  Full AI Report →
                </button>
              </div>
            </motion.div>
          )}

          {/* Tabs */}
          <div className="border-t border-neutral-100 px-4 md:px-6 flex gap-0 overflow-x-auto">
            {TABS.map(t=>{ const Icon=t.icon; return (
              <button key={t.key} onClick={()=>setTab(t.key)}
                className={`relative flex items-center gap-1.5 px-3.5 py-4 text-xs font-medium whitespace-nowrap transition-colors
                  ${tab===t.key?'text-gold':'text-neutral hover:text-graphite'}`}>
                <Icon size={13} strokeWidth={1.5}/>{t.label}
                {t.key==='ai'&&aiData?.warnings?.length>0&&tab!=='ai'&&(
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0"/>
                )}
                {tab===t.key&&<motion.div layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-t-full"
                  style={{background:'#C9A24A'}}/>}
              </button>
            );})}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}
            exit={{opacity:0,y:-10}} transition={{duration:.25}}>
            {tab==='overview'  && <OverviewTab event={event} stats={stats} aiData={aiData} color={color}/>}
            {tab==='guests'    && <GuestsTab eventId={event._id}/>}
            {tab==='seating'   && <SeatingTab eventId={event._id}/>}
            {tab==='timeline'  && <TimelineTab eventId={event._id}/>}
            {tab==='budget'    && <BudgetTab event={event} preloadedAI={aiData}/>}
            {tab==='checklist' && <ChecklistTab eventId={event._id}/>}
            {tab==='ai'        && <AITab event={event} preloadedData={aiData}/>}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const OverviewTab = ({ event, stats, aiData, color }: any) => (
  <div className="space-y-5">
    {/* Primary stats grid */}
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {[
        { title:'Confirmed',      val:stats?.guests?.accepted??'—',       sub:'guests',           color:'#10B981' },
        { title:'Checked In',     val:stats?.guests?.checkedIn??'—',      sub:'on event day',     color:'#C9A24A' },
        { title:'Checklist',      val:`${stats?.checklist?.progress??0}%`,sub:`${stats?.checklist?.done??0}/${stats?.checklist?.total??0} done`, color:'#a78bfa' },
        { title:'Budget Used',    val:stats?.budget?.spent!=null?`$${stats.budget.spent.toLocaleString()}`:'—', sub:`of $${event.budget.toLocaleString()}`, color },
        { title:'Seats Filled',   val:stats?.seating?.occupied!=null?`${stats.seating.occupied}/${stats.seating.totalSeats}`:'—', sub:'seating plan', color:'#14b8a6' },
        { title:'Timeline Items', val:stats?.timeline?.total??'—',        sub:`${stats?.timeline?.upcoming??0} upcoming`, color:'#f59e0b' },
      ].map(s=>(
        <div key={s.title} className="bg-white rounded-2xl border border-neutral-100 p-4 text-center">
          <p className="text-[10px] text-neutral uppercase tracking-widest mb-2">{s.title}</p>
          <p className="font-serif text-2xl mb-0.5" style={{color:s.color}}>{s.val}</p>
          <p className="text-[10px] text-neutral">{s.sub}</p>
        </div>
      ))}
    </div>

    {/* Seating + Timeline row */}
    {(stats?.seating || stats?.timeline) && (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats?.seating && (
          <div className="bg-white rounded-2xl border border-neutral-100 p-5">
            <p className="text-xs text-neutral uppercase tracking-widest mb-3 flex items-center gap-2">
              <LayoutGridIcon size={12} style={{color:'#14b8a6'}}/> Seating Summary
            </p>
            <div className="h-2 bg-neutral-100 rounded-full overflow-hidden mb-2">
              <div className="h-full rounded-full transition-all" style={{width:`${stats.seating.totalSeats>0?(stats.seating.occupied/stats.seating.totalSeats)*100:0}%`,background:'linear-gradient(90deg,#14b8a6,#10B981)'}}/>
            </div>
            <div className="flex justify-between text-xs text-neutral">
              <span>{stats.seating.occupied} occupied</span>
              <span>{stats.seating.available} free · {stats.seating.tables} tables</span>
            </div>
          </div>
        )}
        {stats?.timeline?.total > 0 && (
          <div className="bg-white rounded-2xl border border-neutral-100 p-5">
            <p className="text-xs text-neutral uppercase tracking-widest mb-3 flex items-center gap-2">
              <ClockIcon size={12} style={{color:'#f59e0b'}}/> Timeline
            </p>
            <div className="flex items-center gap-4 text-sm">
              {[
                {l:'Completed', v:stats.timeline.completed, c:'#10B981'},
                {l:'Active',    v:stats.timeline.active,    c:'#C9A24A'},
                {l:'Upcoming',  v:stats.timeline.upcoming,  c:'#f59e0b'},
              ].map(s=>(
                <div key={s.l} className="text-center flex-1">
                  <p className="font-serif text-xl" style={{color:s.c}}>{s.v}</p>
                  <p className="text-[10px] text-neutral">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )}

    {/* AI Suggestions */}
    {aiData?.suggestions?.length>0&&(
      <div className="bg-white rounded-2xl border border-neutral-100 p-6">
        <p className="text-xs text-neutral uppercase tracking-widest mb-4 flex items-center gap-2">
          <SparklesIcon size={12} className="text-gold"/> AI Suggestions
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {aiData.suggestions.map((s:string,i:number)=>(
            <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl text-sm text-graphite/80"
              style={{background:'rgba(201,162,74,0.04)',border:'1px solid rgba(201,162,74,0.15)'}}>
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5" style={{background:'#C9A24A'}}/>
              {s}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);
