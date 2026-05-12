import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangleIcon, TrendingUpIcon, CheckSquareIcon,
  SparklesIcon, RefreshCwIcon, SendIcon, BotIcon, UserIcon,
  LockIcon, ZapIcon, TrashIcon,
} from 'lucide-react';
import { Event, useApp } from '../../contexts/AppContext';
import { useNavigate } from 'react-router-dom';

interface Props { event: Event; preloadedData?: any; }

export const AITab: React.FC<Props> = ({ event, preloadedData }) => {
  const {
    analyzeEvent,       // PAID — explicit refresh only
    getCachedAnalysis,  // FREE — auto-load
    isAiLocked, aiCreditsRemaining, isPremium,
    userSettings, chatMessages, sendChatMessage, clearChat,
  } = useApp();
  const navigate = useNavigate();
  const [data,        setData]        = useState<any>(preloadedData || null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [chatInput,   setChatInput]   = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'analysis'|'chat'>('analysis');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const eventMessages = chatMessages.filter(m => m.eventId === event._id);

  // On mount — load cached (FREE, no credit deduction)
  useEffect(() => {
    if (preloadedData) { setData(preloadedData); return; }
    loadCached();
  }, [event._id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [eventMessages]);

  // FREE — just loads last saved result
  const loadCached = async () => {
    setLoading(true); setError('');
    try {
      const cached = await getCachedAnalysis(event._id);
      setData(cached); // may be null if never analyzed
    } catch(e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  // PAID — user clicked Refresh — costs 1 credit
  const handleRefresh = async () => {
    if (isAiLocked) return;
    setLoading(true); setError('');
    try {
      const fresh = await analyzeEvent(event._id);
      setData(fresh);
    } catch(e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const sendChat = async () => {
    const q = chatInput.trim();
    if (!q || chatLoading) return;
    setChatInput('');
    setChatLoading(true);
    try { await sendChatMessage(event._id, q); }
    finally { setChatLoading(false); }
  };

  const RISK_STYLE: Record<string, any> = {
    high:   { color:'#ef4444', bg:'bg-red-50 border-red-200',   label:'HIGH'   },
    medium: { color:'#C9A24A', bg:'bg-gold/8 border-gold/25',   label:'MEDIUM' },
    low:    { color:'#60a5fa', bg:'bg-blue-50 border-blue-100', label:'LOW'    },
  };

  const getRiskLevel = (msg: string) => {
    const m = msg.toLowerCase();
    if (m.includes('critically') || m.includes('too low') || m.includes('critical')) return 'high';
    if (m.includes('may') || m.includes('large') || m.includes('concern')) return 'medium';
    return 'low';
  };

  if (isAiLocked) return (
    <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
      className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6" style={{ background:'rgba(201,162,74,0.1)', border:'1px solid rgba(201,162,74,0.2)' }}>
        <LockIcon size={32} className="text-gold" />
      </div>
      <h3 className="font-serif text-2xl text-graphite mb-3">AI Credits Exhausted</h3>
      <p className="text-neutral text-sm mb-6 max-w-sm">You've used all your free AI credits. Upgrade to Premium for unlimited AI analysis.</p>
      <button onClick={() => navigate('/upgrade')}
        className="flex items-center gap-2 px-8 py-3 rounded-xl text-graphite font-semibold text-sm transition-all hover:shadow-gold"
        style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
        <ZapIcon size={16}/> Upgrade to Premium
      </button>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Section tabs */}
      <div className="flex gap-2 bg-neutral-100 p-1 rounded-xl w-fit">
        {[{k:'analysis',label:'AI Analysis',Icon:SparklesIcon},{k:'chat',label:'AI Chat',Icon:BotIcon}].map(({k,label,Icon}) => (
          <button key={k} onClick={() => setActiveSection(k as any)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeSection===k ? 'bg-white text-graphite shadow-sm' : 'text-neutral hover:text-graphite'}`}>
            <Icon size={14}/>{label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeSection === 'analysis' ? (
          <motion.div key="analysis" initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-10 }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <SparklesIcon size={18} className="text-gold" />
                <h3 className="font-semibold text-graphite">AI Event Analysis</h3>
                {!isPremium && aiCreditsRemaining !== null && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-gold/10 text-gold font-medium">{aiCreditsRemaining} credits left</span>
                )}
              </div>
              <motion.button onClick={handleRefresh} disabled={loading || isAiLocked}
                whileTap={{ scale:0.95 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral hover:text-graphite border border-neutral-200 hover:border-gold/40 transition-all disabled:opacity-40"
                title="Refresh AI analysis (uses 1 credit)">
                <motion.div animate={loading ? { rotate:360 } : {}} transition={{ repeat:Infinity, duration:0.7, ease:'linear' }}>
                  <RefreshCwIcon size={13}/>
                </motion.div>
                {loading ? 'Analyzing…' : 'Refresh (1 credit)'}
              </motion.button>
            </div>

            {error && <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm mb-4">{error}</div>}

            {loading && !data && (
              <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 bg-neutral-100 rounded-2xl animate-pulse" />)}</div>
            )}

            {!loading && !data && !error && (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background:'rgba(201,162,74,0.08)', border:'1px solid rgba(201,162,74,0.15)' }}>
                  <SparklesIcon size={28} className="text-gold opacity-60"/>
                </div>
                <p className="font-semibold text-graphite mb-2">No Analysis Yet</p>
                <p className="text-neutral text-sm mb-5 max-w-xs">Run your first AI analysis to get budget insights, risk warnings, and smart suggestions for this event.</p>
                <button onClick={handleRefresh} disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl text-graphite font-semibold text-sm transition-all hover:shadow-gold disabled:opacity-50"
                  style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                  <SparklesIcon size={15}/> Run AI Analysis (1 credit)
                </button>
              </div>
            )}

            {data && (
              <div className="space-y-5">
                {/* Score */}
                <div className="bg-white rounded-2xl border border-neutral-100 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs text-neutral font-medium uppercase tracking-wider">Planning Health</span>
                      <p className="text-sm text-neutral mt-1">{data.scoreLabel}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring' }}
                        className="font-serif text-4xl font-bold" style={{ color: data.score >= 75 ? '#10B981' : data.score >= 50 ? '#C9A24A' : '#ef4444' }}>
                        {data.score}
                      </motion.div>
                      <span className="text-xs text-neutral">/100</span>
                    </div>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-neutral-100 overflow-hidden">
                    <motion.div initial={{ width:0 }} animate={{ width:`${data.score}%` }} transition={{ duration:1 }}
                      className="h-full rounded-full"
                      style={{ background: data.score >= 75 ? 'linear-gradient(90deg,#10B981,#34d399)' : data.score >= 50 ? 'linear-gradient(90deg,#C9A24A,#e8c97a)' : 'linear-gradient(90deg,#ef4444,#f87171)' }} />
                  </div>
                </div>

                {/* Risk Level */}
                {data.riskLevel && (
                  <div className={`rounded-2xl border p-5 ${RISK_STYLE[data.riskLevel]?.bg || 'bg-neutral-50 border-neutral-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <AlertTriangleIcon size={16} style={{ color: RISK_STYLE[data.riskLevel]?.color }} />
                        <span className="font-semibold text-sm text-graphite">Risk Level</span>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{ background: RISK_STYLE[data.riskLevel]?.color }}>
                        {RISK_STYLE[data.riskLevel]?.label}
                      </span>
                    </div>
                    {data.topPriority && <p className="text-sm text-graphite mt-2 font-medium">Priority: {data.topPriority}</p>}
                  </div>
                )}

                {/* Warnings */}
                {data.warnings?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-neutral-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <AlertTriangleIcon size={15} className="text-amber-500" />
                      <h4 className="font-semibold text-sm text-graphite">Warnings</h4>
                    </div>
                    <div className="space-y-2">
                      {data.warnings.map((w: string, i: number) => {
                        const rl = getRiskLevel(w);
                        return (
                          <div key={i} className={`flex gap-3 p-3 rounded-xl border text-sm ${RISK_STYLE[rl]?.bg}`}>
                            <span className="text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0 text-white" style={{ background: RISK_STYLE[rl]?.color }}>
                              {RISK_STYLE[rl]?.label}
                            </span>
                            <span className="text-graphite">{w}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {data.suggestions?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-neutral-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUpIcon size={15} className="text-gold" />
                      <h4 className="font-semibold text-sm text-graphite">AI Suggestions</h4>
                    </div>
                    <div className="space-y-2">
                      {data.suggestions.map((s: string, i: number) => (
                        <div key={i} className="flex gap-3 p-3 rounded-xl bg-gold/5 border border-gold/15 text-sm text-graphite">
                          <span className="text-gold font-bold flex-shrink-0">{i+1}.</span>
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Budget Breakdown */}
                {data.budgetBreakdown && (
                  <div className="bg-white rounded-2xl border border-neutral-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUpIcon size={15} className="text-purple-500" />
                      <h4 className="font-semibold text-sm text-graphite">Budget Breakdown</h4>
                    </div>
                    {data.budgetInsight && <p className="text-xs text-neutral mb-4 leading-relaxed">{data.budgetInsight}</p>}
                    <div className="space-y-3">
                      {Object.entries(data.budgetBreakdown).map(([cat, amt]: [string, any]) => {
                        const pct = event.budget > 0 ? Math.round((amt / event.budget) * 100) : 0;
                        return (
                          <div key={cat}>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium text-graphite">{cat}</span>
                              <span className="text-neutral">${amt.toLocaleString()} ({pct}%)</span>
                            </div>
                            <div className="h-2 rounded-full bg-neutral-100 overflow-hidden">
                              <motion.div initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:0.8 }}
                                className="h-full rounded-full" style={{ background:'linear-gradient(90deg,#C9A24A,#e8c97a)' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Checklist */}
                {data.checklistItems?.length > 0 && (
                  <div className="bg-white rounded-2xl border border-neutral-100 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <CheckSquareIcon size={15} className="text-emerald-500" />
                      <h4 className="font-semibold text-sm text-graphite">Suggested Checklist</h4>
                    </div>
                    <div className="space-y-2">
                      {data.checklistItems.map((item: string, i: number) => (
                        <div key={i} className="flex gap-2.5 items-start p-2.5 rounded-lg hover:bg-neutral-50 transition-colors">
                          <div className="w-5 h-5 rounded-md border-2 border-neutral-200 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-graphite">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          /* CHAT */
          <motion.div key="chat" initial={{ opacity:0, x:10 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:10 }}
            className="flex flex-col h-[600px]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BotIcon size={18} className="text-gold" />
                <h3 className="font-semibold text-graphite">AI Chat</h3>
                <span className="text-xs text-neutral">Ask anything about this event</span>
              </div>
              {eventMessages.length > 0 && (
                <button onClick={clearChat}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs text-neutral hover:text-red-500 border border-neutral-200 hover:border-red-200 transition-all">
                  <TrashIcon size={12}/> Clear chat
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-1">
              {eventMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background:'rgba(201,162,74,0.1)', border:'1px solid rgba(201,162,74,0.2)' }}>
                    <BotIcon size={24} className="text-gold" />
                  </div>
                  <p className="font-semibold text-graphite text-sm mb-1">Your AI Event Assistant</p>
                  <p className="text-neutral text-xs max-w-xs">Ask me anything about your event — budget advice, guest tips, timeline, vendors, and more.</p>
                  <div className="mt-6 grid grid-cols-1 gap-2 w-full max-w-xs">
                    {['What vendors should I book first?','Is my budget realistic?','What am I missing in my checklist?'].map(q => (
                      <button key={q} onClick={() => setChatInput(q)}
                        className="text-xs px-3 py-2 rounded-xl text-left hover:bg-gold/10 border border-neutral-200 hover:border-gold/30 text-neutral hover:text-graphite transition-all">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {eventMessages.map(msg => (
                    <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-graphite text-white' : 'bg-gold/10 border border-gold/20'}`}>
                        {msg.role === 'user' ? <UserIcon size={13}/> : <BotIcon size={13} className="text-gold"/>}
                      </div>
                      <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm ${msg.role === 'user' ? 'bg-graphite text-white rounded-tr-sm' : 'bg-white border border-neutral-100 text-graphite rounded-tl-sm'}`}>
                        {msg.text}
                        <div className="text-[10px] mt-1 opacity-50">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="flex gap-3">
                      <div className="w-7 h-7 rounded-xl flex items-center justify-center bg-gold/10 border border-gold/20 flex-shrink-0">
                        <BotIcon size={13} className="text-gold"/>
                      </div>
                      <div className="bg-white border border-neutral-100 rounded-2xl rounded-tl-sm px-4 py-3 flex gap-1.5">
                        {[0,1,2].map(i => <motion.div key={i} animate={{ scale:[1,1.4,1] }} transition={{ repeat:Infinity, duration:0.6, delay:i*0.15 }} className="w-1.5 h-1.5 rounded-full bg-neutral-300" />)}
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </>
              )}
            </div>

            <div className="flex gap-2">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChat()}
                placeholder="Ask about budget, vendors, guests, timeline…"
                className="flex-1 px-4 py-3 rounded-xl border border-neutral-200 text-sm outline-none focus:border-gold/50 transition-colors bg-white" />
              <button onClick={sendChat} disabled={!chatInput.trim() || chatLoading}
                className="px-4 py-3 rounded-xl text-graphite font-semibold transition-all hover:shadow-gold disabled:opacity-40"
                style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                <SendIcon size={16}/>
              </button>
            </div>
            {!isPremium && aiCreditsRemaining !== null && (
              <p className="text-[11px] text-neutral mt-2 text-center">{aiCreditsRemaining} AI credits remaining · 1 credit per message</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
