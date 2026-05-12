import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ZapIcon, UsersIcon, WalletIcon, CalendarIcon, ArrowRightIcon, SparklesIcon,
  PlusIcon, TrendingUpIcon, AlertTriangleIcon, CheckCircleIcon, UserIcon, SettingsIcon,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, BarChart, Bar, CartesianGrid, YAxis } from 'recharts';

const TYPE_COLORS: Record<string,string> = { wedding:'#C9A24A', birthday:'#a78bfa', party:'#f87171', meeting:'#10B981' };

function AnimatedCounter({ target, prefix='', suffix='' }: { target:number; prefix?:string; suffix?:string }) {
  const [count,setCount] = useState(0);
  useEffect(()=>{
    if (target === 0) { setCount(0); return; }
    const step=Math.max(1, target/40); let cur=0;
    const t=setInterval(()=>{ cur+=step; if(cur>=target){setCount(target);clearInterval(t);}else setCount(Math.floor(cur)); },30);
    return ()=>clearInterval(t);
  },[target]);
  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
}

// Build monthly event chart from real data
function buildMonthlyData(events: any[]) {
  const now = new Date();
  const months: { month: string; events: number; budget: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString('en-US', { month: 'short' });
    const eventsInMonth = events.filter(e => {
      const ed = new Date(e.date);
      return ed.getMonth() === d.getMonth() && ed.getFullYear() === d.getFullYear();
    });
    months.push({ month: label, events: eventsInMonth.length, budget: eventsInMonth.reduce((s,e) => s+(e.budget||0),0) });
  }
  return months;
}

export const Dashboard: React.FC = () => {
  const { user, events, eventsLoading, fetchEvents, getCachedAnalysis } = useApp();
  const [aiAlerts, setAiAlerts] = useState<any[]>([]);
  const [chartMode, setChartMode] = useState<'events'|'budget'>('events');

  useEffect(()=>{ fetchEvents(); },[]);

  useEffect(()=>{
    if(events.length===0) return;
    // Use FREE cached reads for dashboard alerts — zero credits deducted
    const loadAlerts = async()=>{
      const results:any[]=[];
      for(const ev of events.slice(0,3)){
        try{
          const data = await getCachedAnalysis(ev._id);
          if(data?.warnings?.length) results.push({ event:ev.title, warnings:data.warnings.slice(0,1), score:data.score });
        }catch{}
      }
      setAiAlerts(results);
    };
    loadAlerts();
  },[events.length]);

  const upcoming = events.filter(e=>new Date(e.date)>=new Date());
  const past = events.filter(e=>new Date(e.date)<new Date());
  const totalBudget = events.reduce((s,e)=>s+(e.budget||0),0);
  const totalGuests = events.reduce((s,e)=>s+(e.guestCount||0),0);

  const chartData = useMemo(() => buildMonthlyData(events), [events]);

  const stats = [
    { label:'Total Events',  value:events.length,   icon:ZapIcon,     color:'#C9A24A', bg:'bg-gold/10'    },
    { label:'Upcoming',      value:upcoming.length,  icon:CalendarIcon, color:'#10B981', bg:'bg-emerald/10' },
    { label:'Total Guests',  value:totalGuests,      icon:UsersIcon,   color:'#a78bfa', bg:'bg-purple-100' },
    { label:'Total Budget',  value:totalBudget,      icon:WalletIcon,  color:'#f87171', bg:'bg-red-50', prefix:'$' },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.5 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-graphite">
            Good morning, <em className="not-italic" style={{ color:'#C9A24A' }}>{user?.name?.split(' ')[0]}</em>
          </h1>
          <p className="text-neutral text-sm mt-1">
            {events.length === 0 ? 'Create your first event to get started.' : `You have ${upcoming.length} upcoming and ${past.length} past events.`}
          </p>
        </div>
        <Link to="/events/create" className="flex items-center gap-2 text-graphite font-semibold px-5 py-3 rounded-xl text-sm transition-all hover:shadow-gold self-start sm:self-auto" style={{ background:'#C9A24A' }}>
          <PlusIcon size={16}/> New Event
        </Link>
      </motion.div>

      {eventsLoading ? (
        <div className="flex items-center justify-center py-20">
          <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:0.8, ease:'linear' }}
            className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{ borderTopColor:'#C9A24A' }} />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((s,i)=>{ const Icon=s.icon; return (
              <motion.div key={s.label} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*.08, duration:.45 }}
                className="bg-white rounded-2xl p-5 border border-neutral-100 hover:shadow-glass transition-all duration-300 group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <Icon size={18} strokeWidth={1.5} style={{ color:s.color }}/>
                  </div>
                  <TrendingUpIcon size={14} className="text-neutral opacity-40"/>
                </div>
                <div className="font-serif text-2xl md:text-3xl text-graphite">
                  <AnimatedCounter target={s.value} prefix={s.prefix||''} />
                </div>
                <p className="text-neutral text-xs mt-1 tracking-wide">{s.label}</p>
              </motion.div>
            );})}
          </div>

          {/* Chart + AI */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.35, duration:.5 }}
              className="lg:col-span-2 bg-white rounded-2xl border border-neutral-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-serif text-xl text-graphite">Event Activity</h3>
                  <p className="text-neutral text-xs mt-0.5">Real data from your events — last 6 months</p>
                </div>
                <div className="flex gap-1 bg-neutral-100 rounded-lg p-1">
                  {(['events','budget'] as const).map(m => (
                    <button key={m} onClick={() => setChartMode(m)}
                      className={`px-3 py-1 rounded-md text-xs font-medium transition-all capitalize ${chartMode===m ? 'bg-white shadow-sm text-graphite' : 'text-neutral hover:text-graphite'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>
              {events.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-center">
                  <p className="text-neutral text-sm">No events yet. Create your first event to see activity here.</p>
                  <Link to="/events/create" className="mt-3 text-xs text-gold hover:underline flex items-center gap-1">Create an event <ArrowRightIcon size={11}/></Link>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C9A24A" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#C9A24A" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" tick={{ fontSize:11, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
                    <YAxis hide allowDecimals={false}/>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false}/>
                    <Tooltip
                      contentStyle={{ background:'#111', border:'none', borderRadius:10, color:'#fff', fontSize:12 }}
                      formatter={(val: any) => chartMode === 'budget' ? [`$${Number(val).toLocaleString()}`, 'Budget'] : [val, 'Events']}
                    />
                    <Area type="monotone" dataKey={chartMode} stroke="#C9A24A" strokeWidth={2.5}
                      fill="url(#goldGrad)" dot={{ fill:'#C9A24A', strokeWidth:0, r:4 }}/>
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </motion.div>

            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.45, duration:.5 }}
              className="bg-graphite rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl"/>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald/8 rounded-full blur-2xl"/>
              <div className="relative z-10">
                <div className="flex items-center gap-2.5 mb-5">
                  <div className="w-8 h-8 rounded-xl bg-gold/20 flex items-center justify-center">
                    <SparklesIcon size={16} className="text-gold" strokeWidth={1.5}/>
                  </div>
                  <div><h3 className="text-white font-serif text-lg">AI Insights</h3><p className="text-neutral text-xs">Smart alerts</p></div>
                </div>
                <div className="space-y-3">
                  {aiAlerts.length>0 ? aiAlerts.map((a,i)=>(
                    <motion.div key={i} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:.6+i*.1 }}
                      className="flex gap-2.5 p-3 rounded-xl bg-white/5 border border-white/8">
                      <AlertTriangleIcon size={14} className="text-gold flex-shrink-0 mt-0.5"/>
                      <div>
                        <p className="text-white/50 text-[10px] uppercase tracking-wider mb-0.5">{a.event}</p>
                        <p className="text-white/70 text-xs leading-relaxed">{a.warnings[0]}</p>
                      </div>
                    </motion.div>
                  )) : (
                    <div className="flex gap-2.5 p-3 rounded-xl bg-white/5 border border-white/8">
                      <CheckCircleIcon size={14} className="text-emerald-400 flex-shrink-0 mt-0.5"/>
                      <p className="text-white/70 text-xs leading-relaxed">No critical issues detected across your events.</p>
                    </div>
                  )}
                </div>
                <Link to="/ai" className="mt-4 flex items-center gap-1.5 text-gold text-xs hover:gap-2.5 transition-all duration-200">
                  Full AI report <ArrowRightIcon size={12}/>
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Events + Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.55, duration:.5 }}
              className="lg:col-span-2 bg-white rounded-2xl border border-neutral-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-serif text-xl text-graphite">Upcoming Events</h3>
                <Link to="/events" className="text-xs text-gold hover:text-gold-dark flex items-center gap-1 transition-colors">See all <ArrowRightIcon size={12}/></Link>
              </div>
              <div className="space-y-3">
                {upcoming.slice(0,4).map((ev,i)=>(
                  <motion.div key={ev._id} initial={{ opacity:0, x:-10 }} animate={{ opacity:1, x:0 }} transition={{ delay:.65+i*.07 }}>
                    <Link to={`/events/${ev._id}`} className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-neutral-lightest transition-all duration-200 group">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-serif flex-shrink-0" style={{ background:TYPE_COLORS[ev.type]||'#C9A24A' }}>
                        {ev.title[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-graphite truncate group-hover:text-gold transition-colors">{ev.title}</p>
                        <p className="text-xs text-neutral mt-0.5">{new Date(ev.date).toLocaleDateString()} · {ev.location}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-serif text-graphite">${ev.budget.toLocaleString()}</p>
                        <p className="text-xs text-neutral">{ev.guestCount} guests</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
                {upcoming.length===0 && (
                  <div className="text-center py-10">
                    <p className="text-neutral text-sm mb-3">No upcoming events yet.</p>
                    <Link to="/events/create" className="text-xs text-gold hover:underline flex items-center gap-1 justify-center">
                      <PlusIcon size={12}/> Create your first event
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>

            <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:.65, duration:.5 }}
              className="bg-white rounded-2xl border border-neutral-100 p-6">
              <h3 className="font-serif text-xl text-graphite mb-5">Quick Actions</h3>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { label:'New Event',    icon:PlusIcon,     to:'/events/create', color:'#C9A24A', bg:'bg-gold/10'     },
                  { label:'Calendar',    icon:CalendarIcon, to:'/calendar',      color:'#10B981', bg:'bg-emerald/10'  },
                  { label:'AI Insights', icon:SparklesIcon, to:'/ai',            color:'#a78bfa', bg:'bg-purple-100'  },
                  { label:'Events',      icon:ZapIcon,      to:'/events',        color:'#f87171', bg:'bg-red-50'      },
                  { label:'Profile',     icon:UserIcon,     to:'/profile',       color:'#60a5fa', bg:'bg-blue-50'     },
                  { label:'Settings',    icon:SettingsIcon, to:'/settings',      color:'#6B7280', bg:'bg-neutral-100' },
                ].map(({label,icon:Icon,to,color,bg})=>(
                  <Link key={to} to={to} className="flex flex-col items-center justify-center gap-2 p-3.5 rounded-xl border border-neutral-100 hover:border-gold/30 transition-all duration-200 group">
                    <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon size={16} strokeWidth={1.5} style={{ color }}/>
                    </div>
                    <span className="text-[11px] font-medium text-graphite text-center leading-tight">{label}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-gold/8 to-gold/4 border border-gold/15">
                <p className="text-xs text-graphite/70 mb-1">Budget across all events</p>
                <p className="font-serif text-2xl text-graphite">${totalBudget.toLocaleString()}</p>
                <p className="text-xs text-neutral mt-1">{events.length} total event{events.length!==1?'s':''} · {totalGuests} guests</p>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
};
