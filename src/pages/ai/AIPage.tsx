import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SparklesIcon, ArrowRightIcon, AlertTriangleIcon, TrendingUpIcon, CheckSquareIcon, CalendarIcon, WalletIcon, SmartphoneIcon, HandshakeIcon, MailIcon, LockIcon, ZapIcon, BotIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const AIPage: React.FC = () => {
  const { events, eventsLoading, fetchEvents, getCachedAnalysis, isAiLocked } = useApp();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<Record<string,any>>({});
  const [loading,  setLoading]  = useState(false);

  useEffect(()=>{ fetchEvents(); },[]);

  useEffect(()=>{
    if(events.length===0) return;
    setLoading(true);
    // Use FREE cached reads — zero credits deducted
    const run = async()=>{
      const results:Record<string,any> = {};
      for(const ev of events){
        try{ 
          const cached = await getCachedAnalysis(ev._id);
          if(cached) results[ev._id] = cached;
        }catch{}
      }
      setAnalyses(results);
      setLoading(false);
    };
    run();
  },[events.length]);

  const allWarnings = events.flatMap(ev=>{
    const a = analyses[ev._id];
    if(!a?.warnings) return [];
    return a.warnings.map((w:string)=>({ event:ev.title, msg:w, score:a.score }));
  });

  const avgScore = events.length
    ? Math.round(Object.values(analyses).reduce((s:number,a:any)=>s+(a?.score||0),0) / events.length)
    : 0;

  const RISK_STYLE: Record<string,any> = {
    high:   { color:'#ef4444', bg:'bg-red-50 border-red-200' },
    medium: { color:'#C9A24A', bg:'bg-gold/8 border-gold/20' },
    low:    { color:'#60a5fa', bg:'bg-blue-50 border-blue-100' },
  };
  const getRisk = (msg:string) => msg.toLowerCase().includes('critically')||msg.toLowerCase().includes('too low')?'high':msg.toLowerCase().includes('may')?'medium':'low';

  if (isAiLocked) return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-graphite">AI Assistant</h1>
          <p className="text-neutral text-sm mt-1">Smart insights across all your events</p>
        </div>
        {/* Locked hero */}
        <div className="rounded-2xl overflow-hidden relative"
          style={{ background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)', border: '1px solid rgba(201,162,74,0.3)' }}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/8 rounded-full blur-3xl pointer-events-none"/>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"/>
          <div className="relative z-10 p-10 flex flex-col items-center text-center">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(201,162,74,0.15)', border: '1px solid rgba(201,162,74,0.3)' }}>
                <LockIcon size={36} className="text-gold" strokeWidth={1.5} />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                <span className="text-white text-xs font-bold">!</span>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4"
              style={{ background: 'rgba(201,162,74,0.1)', border: '1px solid rgba(201,162,74,0.3)' }}>
              <SparklesIcon size={13} className="text-gold" />
              <span className="text-xs font-bold text-gold uppercase tracking-widest">Premium Feature</span>
            </div>
            <h2 className="font-serif text-3xl text-white mb-3">AI Features Are Locked</h2>
            <p className="text-white/60 text-sm max-w-md leading-relaxed mb-8">
              You've used all your free AI credits. Upgrade to Premium for unlimited AI insights, risk detection, budget analysis, and the AI chat assistant across all your events.
            </p>
            {/* Feature grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 w-full max-w-lg">
              {[
                { icon: SparklesIcon, label: 'AI Planning Score' },
                { icon: AlertTriangleIcon, label: 'Risk Detection' },
                { icon: TrendingUpIcon, label: 'Budget Analysis' },
                { icon: BotIcon, label: 'AI Chat Assistant' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-2 p-4 rounded-xl"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="w-8 h-8 rounded-lg bg-gold/15 flex items-center justify-center">
                    <Icon size={16} className="text-gold" />
                  </div>
                  <span className="text-xs text-white/70 text-center">{label}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => navigate('/upgrade')}
              className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-graphite font-bold text-sm transition-all mb-3"
              style={{ background: 'linear-gradient(135deg, #C9A24A, #e8c97a)', boxShadow: '0 4px 20px rgba(201,162,74,0.4)' }}
            >
              <ZapIcon size={16} />
              Upgrade to Premium — from $10/mo
            </button>
            <p className="text-white/40 text-xs">Cancel anytime · Instant activation</p>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl md:text-4xl text-graphite">AI Assistant</h1>
            <p className="text-neutral text-sm mt-1">Smart insights across all your events</p>
          </div>
          <div className="flex items-center gap-2 border rounded-xl px-4 py-2.5 self-start" style={{ borderColor:'rgba(201,162,74,0.3)', background:'rgba(201,162,74,0.06)' }}>
            <SparklesIcon size={15} className="text-gold"/>
            <span className="text-sm font-medium" style={{ color:'#C9A24A' }}>AI Engine</span>
          </div>
        </div>

        {/* Global overview */}
        <div className="bg-graphite rounded-2xl p-7 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/8 rounded-full blur-3xl"/>
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald/6 rounded-full blur-2xl"/>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gold/20 flex items-center justify-center">
                <SparklesIcon size={20} className="text-gold" strokeWidth={1.5}/>
              </div>
              <div>
                <h2 className="text-white font-serif text-xl">Global Planning Health</h2>
                <p className="text-neutral text-xs mt-0.5">Across {events.length} events</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label:'Events Tracked', val:events.length, color:'#C9A24A' },
                { label:'Avg Score', val:loading?'…':`${avgScore}/100`, color:avgScore>=80?'#10B981':avgScore>=60?'#C9A24A':'#ef4444' },
                { label:'Active Risks', val:loading?'…':allWarnings.filter(w=>getRisk(w.msg)==='high').length, color:'#ef4444' },
                { label:'Total Budget', val:`$${events.reduce((s,e)=>s+e.budget,0).toLocaleString()}`, color:'#a78bfa' },
              ].map(s=>(
                <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                  <p className="font-serif text-2xl md:text-3xl" style={{ color:s.color }}>{s.val}</p>
                  <p className="text-neutral-light text-xs mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Risk alerts */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <AlertTriangleIcon size={18} className="text-gold" strokeWidth={1.5}/>
              <h3 className="font-serif text-xl text-graphite">Risk Alerts</h3>
              <span className="ml-auto text-xs bg-red-50 text-red-400 border border-red-100 px-2 py-0.5 rounded-full">
                {allWarnings.filter(w=>getRisk(w.msg)==='high').length} high
              </span>
            </div>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:.8, ease:'linear' }}
                  className="w-6 h-6 border-2 border-neutral-200 rounded-full" style={{ borderTopColor:'#C9A24A' }}/>
              </div>
            ) : allWarnings.length===0 ? (
              <div className="flex items-center gap-3 p-4 bg-emerald/8 border border-emerald/20 rounded-xl text-sm text-emerald">
                All events look healthy. No risks detected!
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {allWarnings.map((w,i)=>{
                  const level = getRisk(w.msg);
                  const s = RISK_STYLE[level];
                  return (
                    <motion.div key={i} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*.08 }}
                      className={`p-4 rounded-xl border ${s.bg}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold tracking-widest uppercase" style={{ color:s.color }}>{level}</span>
                        <span className="text-xs text-neutral truncate max-w-[150px]">{w.event}</span>
                      </div>
                      <p className="text-sm text-graphite">{w.msg}</p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Per-event scores */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <TrendingUpIcon size={18} className="text-emerald" strokeWidth={1.5}/>
              <h3 className="font-serif text-xl text-graphite">Event Scores</h3>
            </div>
            <div className="space-y-3">
              {events.map((ev,i)=>{
                const a = analyses[ev._id];
                const score = a?.score??null;
                return (
                  <motion.div key={ev._id} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*.07 }}>
                    <Link to={`/events/${ev._id}`}
                      className="flex items-center gap-4 p-4 rounded-xl border border-neutral-100 hover:border-gold/40 hover:bg-gold/4 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-graphite text-white flex items-center justify-center font-serif text-sm flex-shrink-0">
                        {ev.title[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-graphite truncate group-hover:text-gold transition-colors">{ev.title}</p>
                        <p className="text-xs text-neutral mt-0.5 capitalize">{ev.type} · ${ev.budget.toLocaleString()}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {score!==null ? (
                          <>
                            <p className="text-sm font-serif" style={{ color:score>=80?'#10B981':score>=60?'#C9A24A':'#ef4444' }}>{score}/100</p>
                            <p className="text-xs text-neutral">score</p>
                          </>
                        ) : (
                          <div className="w-5 h-5 border border-neutral-200 rounded-full border-t-gold animate-spin"/>
                        )}
                      </div>
                      <ArrowRightIcon size={14} className="text-neutral group-hover:text-gold group-hover:translate-x-1 transition-all"/>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* General tips */}
        <div className="mt-6 bg-white rounded-2xl border border-neutral-100 p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <CheckSquareIcon size={18} className="text-blue-400" strokeWidth={1.5}/>
            <h3 className="font-serif text-xl text-graphite">General Planning Tips</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title:'Book Early', desc:'Vendors booked 6+ months ahead save 15–25% on average.', icon: CalendarIcon },
              { title:'Buffer Budget', desc:'Always keep 8–10% of total budget as a contingency fund.', icon: WalletIcon },
              { title:'Digital Invites', desc:'Digital RSVPs eliminate printing costs and speed up responses.', icon: SmartphoneIcon },
              { title:'Package Deals', desc:'Combined venue + catering packages offer significant discounts.', icon: HandshakeIcon },
              { title:'Guest Follow-up', desc:'Send reminders 2 weeks before RSVP deadline to boost response rates.', icon: MailIcon },
              { title:'Checklist First', desc:'Complete at least 60% of your checklist 2 weeks before the event.', icon: CheckSquareIcon },
            ].map((tip,i)=>{
              const Icon = tip.icon;
              return (
              <motion.div key={tip.title} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*.06 }}
                className="flex gap-3 p-4 rounded-xl bg-neutral-lightest border border-neutral-100 hover:border-gold/30 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={18} className="text-gold" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-graphite mb-1">{tip.title}</p>
                  <p className="text-xs text-neutral leading-relaxed">{tip.desc}</p>
                </div>
              </motion.div>
            );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
};
