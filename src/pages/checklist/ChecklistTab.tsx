import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckSquareIcon, SquareIcon, Trash2Icon, PlusIcon, SparklesIcon } from 'lucide-react';
import { useApp, ChecklistItem } from '../../contexts/AppContext';

export const ChecklistTab: React.FC<{ eventId: string; aiGenerated?: boolean }> = ({ eventId, aiGenerated }) => {
  const { getChecklist, addChecklistItem, toggleChecklist, deleteChecklistItem } = useApp();
  const [items, setItems]     = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding]   = useState(false);
  const [newTask, setNewTask]  = useState('');
  const [saving, setSaving]   = useState(false);

  const load = async () => {
    setLoading(true);
    try { setItems(await getChecklist(eventId)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [eventId]);

  const handleToggle = async (item: ChecklistItem) => {
    const prev = [...items];
    setItems(p => p.map(i => i._id===item._id ? { ...i, status: i.status==='done'?'pending':'done', completed: i.status!=='done' } : i));
    try { await toggleChecklist(item._id, item.status); }
    catch { setItems(prev); }
  };

  const handleAdd = async () => {
    if (!newTask.trim()) return;
    setSaving(true);
    try {
      const item = await addChecklistItem(eventId, newTask.trim());
      setItems(p => [...p, item]);
      setNewTask(''); setAdding(false);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    setItems(p => p.filter(i => i._id!==id));
    try { await deleteChecklistItem(id); }
    catch { load(); }
  };

  const done     = items.filter(i => i.status==='done').length;
  const progress = items.length ? Math.round(done/items.length*100) : 0;

  return (
    <div className="space-y-5">
      {/* Progress card */}
      <div className="bg-graphite rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6"/>
            <motion.circle cx="40" cy="40" r="34" fill="none" stroke="#C9A24A" strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2*Math.PI*34}`}
              initial={{ strokeDashoffset:2*Math.PI*34 }}
              animate={{ strokeDashoffset:2*Math.PI*34*(1-progress/100) }}
              transition={{ duration:1.2, ease:'easeOut' }}/>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-serif text-xl">{progress}%</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-white font-serif text-2xl">{done} of {items.length} completed</p>
          <p className="text-neutral-light text-sm mt-1">
            {progress===100 ? 'All tasks complete! Ready to go.'
              : progress>=50 ? 'Over halfway there. Keep going!'
              : items.length === 0 ? 'No tasks yet. Add your first task below.'
              : 'Just getting started. You have got this.'}
          </p>
        </div>
        {aiGenerated !== false && items.length > 0 && (
          <div className="flex items-center gap-2 bg-gold/15 border border-gold/30 rounded-xl px-4 py-2">
            <SparklesIcon size={14} className="text-gold"/>
            <span className="text-gold text-xs font-medium">AI Generated</span>
          </div>
        )}
      </div>

      {/* Task list */}
      <div className="bg-white rounded-2xl border border-neutral-100">
        <div className="flex items-center justify-between p-6 border-b border-neutral-100">
          <h3 className="font-serif text-xl text-graphite">Tasks</h3>
          <button onClick={()=>setAdding(true)}
            className="flex items-center gap-2 text-graphite text-xs font-semibold px-4 py-2.5 rounded-xl transition-all hover:shadow-gold"
            style={{ background:'#C9A24A' }}>
            <PlusIcon size={13}/> Add Task
          </button>
        </div>

        {adding && (
          <motion.div initial={{ opacity:0, height:0 }} animate={{ opacity:1, height:'auto' }}
            className="p-5 border-b border-neutral-100 bg-gold/4">
            <div className="flex gap-3">
              <input autoFocus value={newTask} onChange={e=>setNewTask(e.target.value)}
                onKeyDown={e=>e.key==='Enter'&&handleAdd()}
                placeholder="Enter task description..."
                className="flex-1 px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
              <button onClick={handleAdd} disabled={saving}
                className="px-4 py-3 text-graphite text-sm font-semibold rounded-xl transition-all" style={{ background:'#C9A24A' }}>
                {saving?'...':'Add'}
              </button>
              <button onClick={()=>{ setAdding(false); setNewTask(''); }}
                className="px-4 py-3 border border-neutral-200 text-neutral text-sm rounded-xl">
                Cancel
              </button>
            </div>
          </motion.div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:.8, ease:'linear' }}
              className="w-6 h-6 border-2 border-neutral-200 rounded-full" style={{ borderTopColor:'#C9A24A' }}/>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <SparklesIcon size={32} className="text-neutral mx-auto mb-3" strokeWidth={1}/>
            <p className="text-graphite font-medium mb-1">No tasks yet</p>
            <p className="text-neutral text-sm">Add tasks manually using the button above.</p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {items.map((item,i)=>(
              <motion.div key={item._id} initial={{ opacity:0, x:-8 }} animate={{ opacity:1, x:0 }} transition={{ delay:i*.04 }}
                className={`flex items-center gap-4 px-6 py-4 hover:bg-neutral-lightest transition-colors group ${item.status==='done'?'opacity-60':''}`}>
                <button onClick={()=>handleToggle(item)} className="flex-shrink-0 transition-transform hover:scale-110">
                  {item.status==='done'
                    ? <CheckSquareIcon size={20} className="text-emerald" strokeWidth={1.5}/>
                    : <SquareIcon size={20} className="text-neutral" strokeWidth={1.5}/>}
                </button>
                <span className={`flex-1 text-sm transition-all ${item.status==='done'?'line-through text-neutral':'text-graphite'}`}>
                  {item.task}
                </span>
                <button onClick={()=>handleDelete(item._id)}
                  className="p-1.5 text-neutral hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2Icon size={14} strokeWidth={1.5}/>
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
