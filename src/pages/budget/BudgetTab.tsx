import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { SparklesIcon, RefreshCwIcon, UtensilsIcon, Building2Icon, Flower2Icon, Music2Icon, PackageIcon, TagIcon } from 'lucide-react';
import { Event, useApp } from '../../contexts/AppContext';

const COLORS = ['#C9A24A','#10B981','#a78bfa','#f87171','#60a5fa'];
const ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  Food: UtensilsIcon,
  Venue: Building2Icon,
  Decoration: Flower2Icon,
  Music: Music2Icon,
  Misc: PackageIcon,
};

export const BudgetTab: React.FC<{ event: Event; preloadedAI?: any }> = ({ event, preloadedAI }) => {
  const { getCachedAnalysis, getExpenses, addExpense, deleteExpense } = useApp();
  const [view,     setView]     = useState<'pie'|'bar'>('pie');
  const [aiData,   setAiData]   = useState<any>(preloadedAI || null);
  const [loading,  setLoading]  = useState(!preloadedAI);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [addingExp, setAddingExp] = useState(false);
  const [expForm, setExpForm]   = useState({ category:'', amount:'' });

  useEffect(() => {
    if (preloadedAI) { setAiData(preloadedAI); setLoading(false); }
    else loadAI();
    loadExpenses();
  }, [event._id]);

  // FREE — uses cached analysis, no credit deduction
  const loadAI = async () => {
    setLoading(true);
    try { setAiData(await getCachedAnalysis(event._id)); }
    finally { setLoading(false); }
  };

  const loadExpenses = async () => {
    try { setExpenses(await getExpenses(event._id)); } catch {}
  };

  const handleAddExpense = async () => {
    if (!expForm.category.trim() || !expForm.amount) return;
    try {
      const exp = await addExpense({ eventId: event._id, category: expForm.category, amount: Number(expForm.amount) });
      setExpenses(p => [...p, exp]);
      setExpForm({ category:'', amount:'' }); setAddingExp(false);
    } catch(e:any) { console.error(e.message); }
  };

  const handleDeleteExpense = async (id:string) => {
    try { await deleteExpense(id); setExpenses(p => p.filter(e => e._id!==id)); }
    catch(e:any) { console.error(e.message); }
  };

  const breakdown = aiData?.budgetBreakdown;
  const totalSpent = expenses.reduce((s:number, e:any) => s + e.amount, 0);
  const remaining  = event.budget - totalSpent;

  const chartData = breakdown
    ? Object.entries(breakdown).map(([name, value]:any, i) => {
        const Icon = ICONS[name] || TagIcon;
        return { name, value, pct: Math.round(value/event.budget*100), fill: COLORS[i], Icon };
      })
    : [];

  const CustomTooltip = ({ active, payload }: any) =>
    active && payload?.length ? (
      <div className="bg-graphite text-white px-4 py-2.5 rounded-xl text-xs">
        <p className="font-medium">{payload[0].name}</p>
        <p className="font-serif text-base" style={{ color:'#C9A24A' }}>${payload[0].value.toLocaleString()}</p>
        <p className="text-neutral-light">{Math.round(payload[0].value/event.budget*100)}%</p>
      </div>
    ) : null;

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:.8, ease:'linear' }}
        className="w-10 h-10 border-2 border-neutral-200 rounded-full" style={{ borderTopColor:'#C9A24A' }}/>
      <p className="text-neutral text-sm">AI is calculating your budget breakdown…</p>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Total header */}
      <div className="bg-graphite rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-neutral-light text-xs uppercase tracking-widest mb-1">Total Budget</p>
          <p className="text-white font-serif text-4xl">${event.budget.toLocaleString()}</p>
          {aiData?.budgetInsight && (
            <p className="text-neutral-light text-sm mt-2 max-w-xl leading-relaxed">{aiData.budgetInsight}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-white/50 text-xs mb-1">Spent</p>
            <p className="text-white font-serif text-xl">${totalSpent.toLocaleString()}</p>
          </div>
          <div className="w-px h-10 bg-white/15"/>
          <div className="text-right">
            <p className="text-white/50 text-xs mb-1">Remaining</p>
            <p className="font-serif text-xl" style={{ color: remaining >= 0 ? '#10B981' : '#ef4444' }}>
              ${Math.abs(remaining).toLocaleString()}
            </p>
          </div>
          <button onClick={loadAI} className="p-2.5 rounded-xl border border-white/15 hover:border-gold/40 transition-colors ml-2">
            <RefreshCwIcon size={15} className="text-neutral-light"/>
          </button>
        </div>
      </div>

      {breakdown && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Chart */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <SparklesIcon size={15} className="text-gold"/>
                <h3 className="font-serif text-xl text-graphite">AI Budget Distribution</h3>
              </div>
              <div className="flex gap-2">
                {(['pie','bar'] as const).map(v => (
                  <button key={v} onClick={() => setView(v)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wide transition-all border
                      ${view===v?'text-graphite border-gold':'border-neutral-200 text-neutral hover:border-gold/40'}`}
                    style={view===v?{background:'#C9A24A'}:{}}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              {view==='pie' ? (
                <PieChart>
                  <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={100} paddingAngle={3} dataKey="value">
                    {chartData.map((d,i) => <Cell key={i} fill={d.fill}/>)}
                  </Pie>
                  <Tooltip content={<CustomTooltip/>}/>
                </PieChart>
              ) : (
                <BarChart data={chartData} margin={{ top:10, right:10, left:0, bottom:0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                  <XAxis dataKey="name" tick={{ fontSize:11, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fontSize:11, fill:'#9CA3AF' }} axisLine={false} tickLine={false}/>
                  <Tooltip content={<CustomTooltip/>}/>
                  <Bar dataKey="value" radius={[6,6,0,0]}>
                    {chartData.map((d,i) => <Cell key={i} fill={d.fill}/>)}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 mt-4">
              {chartData.map(d => (
                <div key={d.name} className="flex items-center gap-2 text-xs text-neutral">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background:d.fill }}/>
                  <d.Icon size={12} className="text-neutral" />
                  {d.name} ({d.pct}%)
                </div>
              ))}
            </div>
          </div>

          {/* Breakdown bars */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6">
            <h3 className="font-serif text-xl text-graphite mb-5">Category Breakdown</h3>
            <div className="space-y-4">
              {chartData.map((d,i) => (
                <div key={d.name}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-sm font-medium text-graphite flex items-center gap-2">
                      <d.Icon size={14} className="text-neutral" /> {d.name}
                    </span>
                    <div className="text-right">
                      <span className="text-sm font-serif text-graphite">${d.value.toLocaleString()}</span>
                      <span className="text-xs text-neutral ml-2">{d.pct}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <motion.div initial={{ width:0 }} animate={{ width:`${d.pct}%` }}
                      transition={{ delay:i*.1, duration:.7, ease:'easeOut' }}
                      className="h-full rounded-full" style={{ background:d.fill }}/>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI Suggestions from analysis */}
      {aiData?.suggestions?.length > 0 && (
        <div className="bg-white rounded-2xl border border-neutral-100 p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <SparklesIcon size={18} className="text-gold" strokeWidth={1.5}/>
            <h3 className="font-serif text-xl text-graphite">AI Cost Optimization</h3>
            <span className="ml-auto text-xs bg-gold/10 text-gold px-3 py-1 rounded-full font-medium capitalize">{event.type}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {aiData.suggestions.map((tip:string, i:number) => (
              <div key={i} className="flex gap-3 p-4 rounded-xl bg-neutral-lightest border border-neutral-100">
                <div className="w-1.5 h-1.5 rounded-full bg-gold flex-shrink-0 mt-1.5"/>
                <p className="text-sm text-graphite/80 leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense tracker */}
      <div className="bg-white rounded-2xl border border-neutral-100 p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-serif text-xl text-graphite">Expense Tracker</h3>
          <button onClick={() => setAddingExp(true)}
            className="text-xs font-semibold px-4 py-2 rounded-xl transition-all text-graphite" style={{ background:'#C9A24A' }}>
            + Add Expense
          </button>
        </div>

        {addingExp && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }}
            className="mb-4 flex gap-3 flex-wrap">
            <input value={expForm.category} onChange={e => setExpForm(p=>({...p,category:e.target.value}))}
              placeholder="Category (e.g. Catering)"
              className="flex-1 px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all min-w-[140px]"/>
            <input type="number" value={expForm.amount} onChange={e => setExpForm(p=>({...p,amount:e.target.value}))}
              placeholder="Amount ($)"
              className="w-36 px-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
            <button onClick={handleAddExpense} className="px-4 py-2.5 text-graphite text-sm font-semibold rounded-xl" style={{ background:'#C9A24A' }}>Save</button>
            <button onClick={() => { setAddingExp(false); setExpForm({category:'',amount:''}); }}
              className="px-4 py-2.5 border border-neutral-200 text-neutral text-sm rounded-xl">Cancel</button>
          </motion.div>
        )}

        {expenses.length === 0 ? (
          <p className="text-neutral text-sm text-center py-6">No expenses recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {expenses.map((exp:any) => (
              <div key={exp._id} className="flex items-center justify-between py-3 border-b border-neutral-100 group">
                <span className="text-sm text-graphite">{exp.category}</span>
                <div className="flex items-center gap-3">
                  <span className="font-serif text-base text-graphite">${exp.amount.toLocaleString()}</span>
                  <button onClick={() => handleDeleteExpense(exp._id)}
                    className="text-neutral hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 text-xs">✕</button>
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-3">
              <span className="text-sm font-semibold text-graphite">Total Spent</span>
              <span className="font-serif text-xl" style={{ color: remaining >= 0 ? '#10B981' : '#ef4444' }}>
                ${totalSpent.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
