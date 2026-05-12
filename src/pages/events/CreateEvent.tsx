import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon, ArrowRightIcon, CalendarIcon, MapPinIcon,
  UsersIcon, WalletIcon, ZapIcon, SparklesIcon, AlertTriangleIcon,
  CheckCircleIcon, LightbulbIcon, HeartIcon, GiftIcon, BriefcaseIcon, CheckIcon, PartyPopperIcon,
  LockIcon, MessageSquareIcon, XIcon,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const TYPES = ['wedding','birthday','party','meeting'] as const;
const TYPE_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  wedding: HeartIcon, birthday: GiftIcon, party: PartyPopperIcon, meeting: BriefcaseIcon,
};

export const CreateEvent: React.FC = () => {
  const { createEvent, getBudgetSuggestions, isAiLocked, isPremium, aiCreditsRemaining } = useApp();
  const navigate = useNavigate();
  const [step, setStep]     = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError]   = useState('');
  const [form, setForm]     = useState({
    title:'', type:'wedding' as typeof TYPES[number],
    date:'', location:'', budget:0, guestCount:0, description:'',
  });
  const [generateAiChecklist, setGenerateAiChecklist] = useState(true);
  const [aiData,    setAiData]    = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);

  // AI Event Summary (optional feature — step 2)
  const [showSummaryInput, setShowSummaryInput]   = useState(false);
  const [eventSummary, setEventSummary]           = useState('');
  const [summaryAiData, setSummaryAiData]         = useState<any>(null);
  const [summaryLoading, setSummaryLoading]       = useState(false);
  const [summaryGenerated, setSummaryGenerated]   = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>|null>(null);
  const aiLimitReached = isAiLocked;

  const set = (k:string, v:any) => setForm(p => ({ ...p, [k]: v }));

  // Budget auto-suggestions
  useEffect(() => {
    if (step !== 2 || aiLimitReached || !form.budget || form.budget < 100) { setAiData(null); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setAiLoading(true); setAiData(null);
      try { setAiData(await getBudgetSuggestions(form.budget, form.guestCount, form.type)); }
      catch { setAiData(null); }
      finally { setAiLoading(false); }
    }, 700);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [form.budget, form.guestCount, form.type, step]);

  // Generate AI suggestions from user summary
  const handleGenerateSummaryAI = async () => {
    if (!eventSummary.trim() || aiLimitReached) return;
    setSummaryLoading(true); setSummaryAiData(null);
    try {
      // Use getBudgetSuggestions with the summary context
      const data = await getBudgetSuggestions(form.budget || 5000, form.guestCount || 50, form.type, eventSummary);
      setSummaryAiData(data);
      setSummaryGenerated(true);
    } catch(e) { console.error(e); }
    finally { setSummaryLoading(false); }
  };

  const handleSubmit = async () => {
    setSaving(true); setError('');
    try {
      const ev = await createEvent({
        title: form.title, type: form.type, date: form.date,
        location: form.location, budget: form.budget,
        guestCount: form.guestCount, status: 'upcoming',
        description: eventSummary || form.description,
        generateAiChecklist,
      });
      navigate(`/events/${ev._id}`);
    } catch(err:any) { setError(err.message || 'Failed to create event'); setSaving(false); }
  };

  const steps = ['Event Details', 'Budget & AI', 'Review'];
  const creditCost = eventSummary.trim() ? 2 : 1;

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
        <Link to="/events" className="flex items-center gap-2 text-neutral hover:text-graphite text-sm mb-8 group transition-colors">
          <ArrowLeftIcon size={14} className="group-hover:-translate-x-1 transition-transform"/> Back to Events
        </Link>
        <h1 className="font-serif text-3xl md:text-4xl text-graphite mb-2">Create Event</h1>
        <p className="text-neutral text-sm mb-8">Fill in the details to get started with AI-powered planning</p>

        {aiLimitReached && (
          <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
            className="mb-6 p-4 rounded-2xl border flex items-start gap-3"
            style={{ background:'rgba(245,158,11,0.08)', borderColor:'rgba(245,158,11,0.35)' }}>
            <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
              <LockIcon size={15} className="text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-800 mb-0.5">AI features are locked</p>
              <p className="text-xs text-amber-700 leading-relaxed">
                You've used your free AI credits. This event will be created without AI features.{' '}
                <button onClick={() => navigate('/upgrade')} className="font-bold underline">Upgrade to Premium</button>
              </p>
            </div>
          </motion.div>
        )}

        {error && <div className="mb-4 p-3 rounded-xl text-sm text-red-400 bg-red-50 border border-red-100">{error}</div>}

        {/* Progress */}
        <div className="flex items-center gap-3 mb-10">
          {steps.map((s,i) => (
            <React.Fragment key={s}>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${step>i+1?'text-white':step===i+1?'text-graphite':'bg-neutral-200 text-neutral'}`}
                  style={step>i+1?{background:'#10B981'}:step===i+1?{background:'#C9A24A'}:{}}>
                  {step>i+1 ? <CheckIcon size={12} className="text-white"/> : i+1}
                </div>
                <span className={`text-xs hidden sm:block ${step===i+1?'text-graphite font-medium':'text-neutral'}`}>{s}</span>
              </div>
              {i<steps.length-1 && <div className={`flex-1 h-0.5 rounded transition-all duration-300 ${step>i+1?'bg-emerald-400':'bg-neutral-200'}`}/>}
            </React.Fragment>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
            exit={{ opacity:0, x:-20 }} transition={{ duration:.3 }}
            className="bg-white rounded-2xl border border-neutral-100 p-8 shadow-glass">

            {/* STEP 1 */}
            {step===1 && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-3 block">Event Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {TYPES.map(t => {
                      const Icon = TYPE_ICONS[t];
                      return (
                        <button key={t} onClick={() => set('type',t)}
                          className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 text-left ${form.type===t?'border-gold bg-gold/8 text-graphite':'border-neutral-200 hover:border-gold/40 text-neutral'}`}>
                          <Icon size={18} className="text-gold"/>
                          <span className="text-sm font-medium capitalize">{t}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-2 block">Event Title</label>
                  <input value={form.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. Sarah & James Wedding"
                    className="w-full px-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"/>
                </div>
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-2 block">Date & Time</label>
                  <div className="relative">
                    <CalendarIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral pointer-events-none" strokeWidth={1.5}/>
                    <input type="datetime-local" value={form.date} onChange={e=>set('date',e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"/>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-2 block">Location</label>
                  <div className="relative">
                    <MapPinIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral pointer-events-none" strokeWidth={1.5}/>
                    <input value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Venue name or address"
                      className="w-full pl-11 pr-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"/>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step===2 && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-2 block">Expected Guests</label>
                  <div className="relative">
                    <UsersIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral pointer-events-none" strokeWidth={1.5}/>
                    <input type="number" value={form.guestCount||''} onChange={e=>set('guestCount',parseInt(e.target.value)||0)} placeholder="e.g. 100"
                      className="w-full pl-11 pr-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"/>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-semibold text-graphite tracking-widest uppercase mb-2 block">Total Budget (USD)</label>
                  <div className="relative">
                    <WalletIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral pointer-events-none" strokeWidth={1.5}/>
                    <input type="number" value={form.budget||''} onChange={e=>set('budget',parseInt(e.target.value)||0)} placeholder="e.g. 5000"
                      className="w-full pl-11 pr-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all"/>
                  </div>
                </div>

                {/* AI Event Summary — Optional */}
                <div className="rounded-2xl border overflow-hidden" style={{ borderColor: showSummaryInput ? 'rgba(201,162,74,0.4)' : 'rgba(0,0,0,0.08)' }}>
                  <button className="w-full flex items-center justify-between px-5 py-4 hover:bg-neutral-50 transition-colors"
                    onClick={() => setShowSummaryInput(p => !p)}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background:'rgba(201,162,74,0.1)' }}>
                        <MessageSquareIcon size={15} className="text-gold"/>
                      </div>
                      <div className="text-left">
                        <p className="text-sm font-semibold text-graphite">Describe Your Vision to AI <span className="text-xs font-normal text-neutral ml-1">(optional)</span></p>
                        <p className="text-xs text-neutral mt-0.5">Tell AI about your style, vibe, or priorities — it'll suggest smarter recommendations</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                      {!aiLimitReached && <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold" style={{ background:'rgba(201,162,74,0.12)', color:'#C9A24A', border:'1px solid rgba(201,162,74,0.25)' }}>+1 credit</span>}
                      <motion.div animate={{ rotate: showSummaryInput ? 45 : 0 }}>
                        <ZapIcon size={14} className="text-neutral"/>
                      </motion.div>
                    </div>
                  </button>

                  <AnimatePresence>
                    {showSummaryInput && (
                      <motion.div initial={{ height:0, opacity:0 }} animate={{ height:'auto', opacity:1 }} exit={{ height:0, opacity:0 }}
                        style={{ overflow:'hidden' }}>
                        <div className="px-5 pb-5 border-t border-neutral-100 pt-4 space-y-3">
                          {aiLimitReached ? (
                            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-700">
                              AI summary requires credits. <button onClick={() => navigate('/upgrade')} className="font-bold underline">Upgrade</button> to unlock.
                            </div>
                          ) : (
                            <>
                              <textarea value={eventSummary} onChange={e => setEventSummary(e.target.value)}
                                placeholder="e.g. I want something intimate and elegant, garden-themed. Budget flexibility on flowers. Guest comfort is top priority. Maybe a live band?"
                                rows={4}
                                className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all resize-none"/>
                              <div className="flex items-center justify-between">
                                <p className="text-xs text-neutral">This uses <strong className="text-graphite">2 AI credits</strong> instead of 1</p>
                                <button onClick={handleGenerateSummaryAI} disabled={!eventSummary.trim() || summaryLoading}
                                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-graphite transition-all hover:shadow-gold disabled:opacity-40"
                                  style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                                  {summaryLoading ? (
                                    <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:0.7,ease:'linear'}} className="w-3 h-3 border-2 border-graphite/30 border-t-graphite rounded-full"/>
                                  ) : <SparklesIcon size={13}/>}
                                  {summaryLoading ? 'Generating...' : 'Generate AI Suggestions'}
                                </button>
                              </div>

                              {/* Summary AI Results */}
                              <AnimatePresence>
                                {summaryAiData && summaryGenerated && (
                                  <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
                                    className="rounded-xl p-4 border space-y-3" style={{ background:'rgba(201,162,74,0.04)', borderColor:'rgba(201,162,74,0.2)' }}>
                                    <div className="flex items-center gap-2">
                                      <CheckCircleIcon size={14} className="text-emerald-500"/>
                                      <span className="text-xs font-semibold text-graphite">AI Suggestions Based on Your Vision</span>
                                    </div>
                                    {summaryAiData.verdict && (
                                      <p className="text-sm text-graphite leading-relaxed">{summaryAiData.verdict}</p>
                                    )}
                                    {summaryAiData.tips?.slice(0,3).map((tip: string, i: number) => (
                                      <div key={i} className="flex gap-2 text-xs text-graphite/80">
                                        <span className="text-gold font-bold">✦</span><span>{tip}</span>
                                      </div>
                                    ))}
                                    {summaryAiData.budgetBreakdown && (
                                      <div className="pt-2">
                                        <p className="text-xs font-semibold text-graphite mb-2">Suggested Allocation</p>
                                        <div className="space-y-2">
                                          {Object.entries(summaryAiData.budgetBreakdown).slice(0,4).map(([cat, amt]: any) => (
                                            <div key={cat} className="flex justify-between text-xs">
                                              <span className="text-neutral">{cat}</span>
                                              <span className="font-semibold text-graphite">${amt.toLocaleString()}</span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* AI Checklist toggle */}
                <div className="rounded-2xl border border-neutral-100 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 bg-neutral-lightest">
                    <div className="flex items-center gap-3">
                      <SparklesIcon size={16} className="text-gold"/>
                      <div>
                        <p className="text-sm font-semibold text-graphite">Generate AI Checklist</p>
                        <p className="text-xs text-neutral mt-0.5">Auto-create a tailored task list for your event</p>
                      </div>
                    </div>
                    {aiLimitReached ? (
                      <span className="text-xs px-3 py-1.5 rounded-full font-medium text-amber-600 bg-amber-50 border border-amber-200">Locked</span>
                    ) : (
                      <button onClick={() => setGenerateAiChecklist(p => !p)}
                        className={`relative w-11 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${generateAiChecklist?'bg-gold':'bg-neutral-200'}`}>
                        <motion.div animate={{ x: generateAiChecklist?20:2 }} transition={{ type:'spring', stiffness:500, damping:30 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"/>
                      </button>
                    )}
                  </div>
                </div>

                {/* Budget AI suggestions */}
                {!aiLimitReached && (
                  <AnimatePresence>
                    {(aiLoading || aiData) && form.budget > 0 && (
                      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                        className="rounded-2xl overflow-hidden border" style={{ borderColor:'rgba(201,162,74,0.3)', background:'rgba(201,162,74,0.04)' }}>
                        <div className="flex items-center gap-2.5 px-5 py-3.5 border-b" style={{ borderColor:'rgba(201,162,74,0.2)', background:'rgba(201,162,74,0.08)' }}>
                          <SparklesIcon size={15} style={{ color:'#C9A24A' }}/>
                          <span className="text-xs font-semibold tracking-widest uppercase" style={{ color:'#C9A24A' }}>AI Budget Analysis</span>
                          {aiLoading && <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.7,ease:'linear'}} className="w-3.5 h-3.5 border-2 border-gold/30 rounded-full ml-auto" style={{ borderTopColor:'#C9A24A' }}/>}
                          {!aiLoading && aiData && <span className="ml-auto text-xs text-emerald-500 flex items-center gap-1"><CheckCircleIcon size={11}/> Ready</span>}
                        </div>
                        {aiLoading && (
                          <div className="px-5 py-6 text-center">
                            <p className="text-sm text-neutral">Analysing your ${form.budget.toLocaleString()} budget for {form.guestCount} guests…</p>
                          </div>
                        )}
                        {!aiLoading && aiData && (
                          <div className="px-5 py-5 space-y-4">
                            <div className="flex items-start gap-2.5">
                              <ZapIcon size={15} className="text-gold flex-shrink-0 mt-0.5"/>
                              <p className="text-sm text-graphite font-medium leading-relaxed">{aiData.verdict}</p>
                            </div>
                            {aiData.warnings?.length > 0 && aiData.warnings.map((w:string, i:number) => (
                              <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-100">
                                <AlertTriangleIcon size={13} className="text-red-400 flex-shrink-0 mt-0.5"/>
                                <p className="text-xs text-red-700 leading-relaxed">{w}</p>
                              </div>
                            ))}
                            {aiData.budgetBreakdown && (
                              <div>
                                <p className="text-xs font-semibold text-graphite uppercase tracking-widest mb-3 flex items-center gap-1.5">
                                  <WalletIcon size={11}/> Recommended Breakdown
                                </p>
                                <div className="space-y-2.5">
                                  {Object.entries(aiData.budgetBreakdown).map(([label, val]:any, i) => {
                                    const pct = Math.round((val/form.budget)*100);
                                    return (
                                      <div key={label} className="flex items-center gap-3">
                                        <span className="text-xs text-neutral w-20 flex-shrink-0">{label}</span>
                                        <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                                          <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }}
                                            transition={{ delay:i*0.08, duration:0.6 }} className="h-full rounded-full" style={{ background:'#C9A24A' }}/>
                                        </div>
                                        <span className="text-xs font-semibold text-graphite w-20 text-right flex-shrink-0">
                                          ${val.toLocaleString()} <span className="text-neutral font-normal">({pct}%)</span>
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                            {aiData.tips?.length > 0 && (
                              <div>
                                <p className="text-xs font-semibold text-graphite uppercase tracking-widest mb-2 flex items-center gap-1.5">
                                  <LightbulbIcon size={11}/> Money-Saving Tips
                                </p>
                                {aiData.tips.map((tip:string, i:number) => (
                                  <motion.div key={i} initial={{ opacity:0, x:-6 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*0.07 }}
                                    className="flex items-start gap-2.5 text-xs text-graphite/80 leading-relaxed p-2.5 rounded-lg bg-white border border-neutral-100 mb-2">
                                    <div className="w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0 mt-1.5"/>
                                    {tip}
                                  </motion.div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            )}

            {/* STEP 3 */}
            {step===3 && (
              <div className="space-y-4">
                <h3 className="font-serif text-xl text-graphite mb-4">Review Your Event</h3>
                {[
                  { label:'Title',    value:form.title },
                  { label:'Type',     value:form.type },
                  { label:'Date',     value:form.date ? new Date(form.date).toLocaleDateString() : '—' },
                  { label:'Location', value:form.location },
                  { label:'Guests',   value:`${form.guestCount} expected` },
                  { label:'Budget',   value:`$${form.budget.toLocaleString()}` },
                ].map(({label,value}) => (
                  <div key={label} className="flex justify-between items-center py-3 border-b border-neutral-100">
                    <span className="text-xs text-neutral uppercase tracking-widest">{label}</span>
                    <span className="text-sm font-medium text-graphite capitalize">{value}</span>
                  </div>
                ))}
                {eventSummary && (
                  <div className="py-3 border-b border-neutral-100">
                    <span className="text-xs text-neutral uppercase tracking-widest block mb-1">Your Vision Summary</span>
                    <p className="text-xs text-graphite/70 leading-relaxed italic">"{eventSummary.slice(0,120)}{eventSummary.length>120?'…':''}"</p>
                  </div>
                )}
                <div className="flex justify-between items-center py-3 border-b border-neutral-100">
                  <span className="text-xs text-neutral uppercase tracking-widest">AI Checklist</span>
                  <span className="text-sm font-medium text-graphite flex items-center gap-1.5">
                    {aiLimitReached ? <span className="text-amber-600">Manual (locked)</span> : generateAiChecklist ? <><SparklesIcon size={12} className="text-gold"/> AI Generated</> : 'Manual'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-neutral-100">
                  <span className="text-xs text-neutral uppercase tracking-widest">AI Credits Used</span>
                  <span className="text-sm font-semibold" style={{ color:'#C9A24A' }}>{aiLimitReached ? '0 (locked)' : `${creditCost} credit${creditCost>1?'s':''}`}</span>
                </div>

                {!aiLimitReached ? (
                  <div className="mt-4 p-4 rounded-xl border border-emerald-100" style={{ background:'rgba(16,185,129,0.05)' }}>
                    <div className="flex items-center gap-2 mb-1">
                      <SparklesIcon size={13} className="text-emerald-500"/>
                      <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">AI Ready</span>
                    </div>
                    <p className="text-xs text-graphite/70 leading-relaxed">
                      The AI will analyse your event and show budget insights, risk warnings, and{generateAiChecklist?' a custom checklist':' suggestions'} on the AI tab.
                      {eventSummary && ' Your vision summary will guide more personalized recommendations.'}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 p-4 rounded-xl border border-amber-200" style={{ background:'rgba(245,158,11,0.05)' }}>
                    <div className="flex items-center gap-2 mb-1">
                      <LockIcon size={13} className="text-amber-500"/>
                      <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">AI Features Locked</span>
                    </div>
                    <p className="text-xs text-graphite/70 leading-relaxed">
                      Event will be created without AI.{' '}
                      <button onClick={() => navigate('/upgrade')} className="text-gold font-semibold hover:underline">Upgrade to unlock AI →</button>
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button onClick={() => setStep(p=>Math.max(1,p-1))} disabled={step===1}
            className="flex items-center gap-2 px-5 py-3 border border-neutral-200 rounded-xl text-sm text-neutral hover:border-gold hover:text-gold transition-all disabled:opacity-30 disabled:pointer-events-none">
            <ArrowLeftIcon size={14}/> Previous
          </button>
          {step<3 ? (
            <button onClick={() => setStep(p=>Math.min(3,p+1))}
              disabled={step===1 && (!form.title||!form.date||!form.location)}
              className="flex items-center gap-2 text-graphite font-semibold px-6 py-3 rounded-xl text-sm transition-all hover:shadow-gold disabled:opacity-40 disabled:pointer-events-none"
              style={{ background:'#C9A24A' }}>
              Next <ArrowRightIcon size={14}/>
            </button>
          ) : (
            <motion.button onClick={handleSubmit} disabled={saving} whileTap={{ scale:.97 }}
              className="flex items-center gap-2 text-graphite font-semibold px-6 py-3 rounded-xl text-sm transition-all hover:shadow-gold disabled:opacity-60"
              style={{ background:'#C9A24A' }}>
              {saving ? 'Creating…' : 'Create Event'} <ZapIcon size={14}/>
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
