import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import {
  PlusIcon, Trash2Icon, EditIcon, ClockIcon, AlertTriangleIcon,
  CheckCircleIcon, GripVerticalIcon, CalendarIcon, ZapIcon
} from 'lucide-react';
import { useApp, TimelineItem } from '../../contexts/AppContext';

const CATEGORIES = ['Ceremony','Reception','Dining','Entertainment','Photography','Logistics','Other'] as const;
const CAT_STYLES: Record<string,{color:string;bg:string;emoji:string}> = {
  Ceremony:      {color:'#C9A24A', bg:'rgba(201,162,74,0.1)',   emoji:''},
  Reception:     {color:'#a78bfa', bg:'rgba(167,139,250,0.1)',  emoji:''},
  Dining:        {color:'#f59e0b', bg:'rgba(245,158,11,0.1)',   emoji:''},
  Entertainment: {color:'#10B981', bg:'rgba(16,185,129,0.1)',   emoji:''},
  Photography:   {color:'#ec4899', bg:'rgba(236,72,153,0.1)',   emoji:''},
  Logistics:     {color:'#60a5fa', bg:'rgba(96,165,250,0.1)',   emoji:''},
  Other:         {color:'#6B7280', bg:'rgba(107,114,128,0.08)', emoji:''},
};

const toMin = (t:string) => { const [h,m]=t.split(':').map(Number); return h*60+m; };
const fmt   = (t:string) => { const [h,m]=t.split(':').map(Number); const ampm=h>=12?'PM':'AM'; const h12=h%12||12; return `${h12}:${String(m).padStart(2,'0')} ${ampm}`; };
const dur   = (s:string,e:string) => { const d=toMin(e)-toMin(s); if(d<=0) return ''; const h=Math.floor(d/60),m=d%60; return h>0?(m>0?`${h}h ${m}m`:`${h}h`):`${m}m`; };

const EMPTY = {title:'',description:'',startTime:'09:00',endTime:'10:00',category:'Other',notes:'',color:'#C9A24A'};

export const TimelineTab: React.FC<{ eventId: string }> = ({ eventId }) => {
  const { getTimeline, createTimelineItem, updateTimelineItem, deleteTimelineItem, reorderTimeline } = useApp();
  const [items,    setItems]    = useState<TimelineItem[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState<TimelineItem|null>(null);
  const [form,     setForm]     = useState({...EMPTY});
  const [saving,   setSaving]   = useState(false);
  const [conflicts,setConflicts]= useState<{id:string;title:string;startTime:string;endTime:string}[]>([]);
  const [error,    setError]    = useState('');
  const reorderTimeout = useRef<any>(null);

  const load = async () => {
    setLoading(true);
    try { const data = await getTimeline(eventId); setItems(data.sort((a,b)=>a.order-b.order||a.startTime.localeCompare(b.startTime))); }
    catch(e:any) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [eventId]);

  const handleSave = async () => {
    if (!form.title.trim()||!form.startTime||!form.endTime) return;
    if (toMin(form.endTime)<=toMin(form.startTime)) { setError('End time must be after start time'); return; }
    setSaving(true);
    try {
      const cs = CAT_STYLES[form.category];
      if (editing) {
        const res:any = await updateTimelineItem(editing._id,{...form,color:cs?.color||'#C9A24A'});
        setConflicts(res.conflicts||[]);
        setItems(p=>p.map(i=>i._id===editing._id?res.data:i).sort((a,b)=>a.startTime.localeCompare(b.startTime)));
      } else {
        const res:any = await createTimelineItem({eventId,...form,color:cs?.color||'#C9A24A'});
        setConflicts(res.conflicts||[]);
        setItems(p=>[...p,res.data].sort((a,b)=>a.startTime.localeCompare(b.startTime)));
      }
      setShowForm(false); setEditing(null); setForm({...EMPTY});
    } catch(e:any) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id:string) => {
    try { await deleteTimelineItem(id); setItems(p=>p.filter(i=>i._id!==id)); }
    catch(e:any) { setError(e.message); }
  };

  const handleReorder = async (newOrder: TimelineItem[]) => {
    setItems(newOrder);
    if (reorderTimeout.current) clearTimeout(reorderTimeout.current);
    reorderTimeout.current = setTimeout(async () => {
      try { await reorderTimeline(eventId, newOrder.map(i=>i._id)); }
      catch {}
    }, 600);
  };

  const now = new Date();
  const nowMin = now.getHours()*60+now.getMinutes();

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}}
        className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{borderTopColor:'#C9A24A'}}/>
    </div>
  );

  return (
    <div className="space-y-5">
      {error&&<div className="p-3 rounded-xl text-sm text-red-400 bg-red-50 border border-red-100 flex justify-between">{error}<button onClick={()=>setError('')}>✕</button></div>}

      {/* Conflict warnings */}
      <AnimatePresence>
        {conflicts.length>0&&(
          <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            className="p-4 rounded-xl border" style={{background:'rgba(245,158,11,0.08)',borderColor:'rgba(245,158,11,0.3)'}}>
            <div className="flex items-start gap-3">
              <AlertTriangleIcon size={16} className="text-amber-500 flex-shrink-0 mt-0.5"/>
              <div>
                <p className="text-sm font-semibold text-graphite mb-1">Scheduling Conflict Detected</p>
                {conflicts.map(c=>(
                  <p key={c.id} className="text-xs text-neutral">
                    Overlaps with <strong>{c.title}</strong> ({fmt(c.startTime)} – {fmt(c.endTime)})
                  </p>
                ))}
              </div>
              <button onClick={()=>setConflicts([])} className="ml-auto text-neutral hover:text-graphite transition-colors text-xs">Dismiss</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats + Add button */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {[
            {l:'Activities', v:items.length,                                   c:'#C9A24A'},
            {l:'Completed',  v:items.filter(i=>toMin(i.endTime)<nowMin).length, c:'#10B981'},
            {l:'Upcoming',   v:items.filter(i=>toMin(i.startTime)>nowMin).length,c:'#a78bfa'},
          ].map(s=>(
            <div key={s.l} className="text-center">
              <p className="font-serif text-2xl" style={{color:s.c}}>{s.v}</p>
              <p className="text-xs text-neutral">{s.l}</p>
            </div>
          ))}
        </div>
        <button onClick={()=>{setEditing(null);setForm({...EMPTY});setShowForm(true);}}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-graphite hover:shadow-gold transition-all"
          style={{background:'#C9A24A'}}>
          <PlusIcon size={14}/> Add Activity
        </button>
      </div>

      {/* Timeline */}
      {items.length===0?(
        <div className="bg-white rounded-2xl border border-neutral-100 p-14 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{background:'rgba(201,162,74,0.1)',border:'1px solid rgba(201,162,74,0.2)'}}>
            <ClockIcon size={24} style={{color:'#C9A24A'}}/>
          </div>
          <h3 className="font-serif text-xl text-graphite mb-2">No activities yet</h3>
          <p className="text-neutral text-sm mb-5">Build your event schedule by adding activities.</p>
          <button onClick={()=>setShowForm(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-graphite"
            style={{background:'#C9A24A'}}>
            <PlusIcon size={14}/> Add First Activity
          </button>
        </div>
      ):(
        <div className="relative">
          {/* Timeline spine */}
          <div className="absolute left-[31px] top-4 bottom-4 w-0.5 bg-neutral-200 rounded-full" style={{zIndex:0}}/>

          <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-3">
            {items.map((item,idx)=>{
              const cs      = CAT_STYLES[item.category]||CAT_STYLES.Other;
              const sMin    = toMin(item.startTime);
              const eMin    = toMin(item.endTime);
              const active  = nowMin>=sMin&&nowMin<eMin;
              const past    = nowMin>=eMin;
              return (
                <Reorder.Item key={item._id} value={item}>
                  <motion.div layout initial={{opacity:0,x:-16}} animate={{opacity:1,x:0}} transition={{delay:idx*.04}}
                    className={`flex items-start gap-4 group relative`}>
                    {/* Timeline dot */}
                    <div className={`relative z-10 flex-shrink-0 w-[14px] h-[14px] rounded-full mt-5 ml-[25px] border-2 transition-all ${active?'animate-pulse':''}`}
                      style={{background:past?cs.color:active?cs.color:'white',borderColor:cs.color}}>
                      {active&&<div className="absolute inset-0 rounded-full animate-ping opacity-30" style={{background:cs.color}}/>}
                    </div>

                    {/* Card */}
                    <div className={`flex-1 bg-white rounded-2xl border overflow-hidden shadow-sm transition-all hover:shadow-md ${active?'ring-2':''}` }
                      style={{borderColor:active?cs.color:'#E5E7EB',ringColor:cs.color}}>
                      {/* Colored top bar */}
                      <div className="h-1" style={{background:cs.color,opacity:past?0.4:1}}/>
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="text-xs px-2.5 py-0.5 rounded-full font-medium"
                                style={{background:cs.bg,color:cs.color}}>
                                {item.category}
                              </span>
                              {active&&<span className="text-xs px-2.5 py-0.5 rounded-full font-semibold animate-pulse" style={{background:'rgba(16,185,129,0.15)',color:'#10B981'}}>● Live</span>}
                              {past&&<span className="text-xs px-2.5 py-0.5 rounded-full" style={{background:'rgba(107,114,128,0.1)',color:'#9CA3AF'}}>Done</span>}
                            </div>
                            <h3 className={`font-semibold text-sm mb-1 ${past?'text-neutral line-through':'text-graphite'}`}>{item.title}</h3>
                            {item.description&&<p className="text-xs text-neutral leading-relaxed mb-2">{item.description}</p>}
                            <div className="flex items-center gap-3 text-xs text-neutral flex-wrap">
                              <span className="flex items-center gap-1 font-medium" style={{color:cs.color}}>
                                <ClockIcon size={11}/>{fmt(item.startTime)} – {fmt(item.endTime)}
                              </span>
                              {dur(item.startTime,item.endTime)&&(
                                <span className="text-neutral">{dur(item.startTime,item.endTime)}</span>
                              )}
                            </div>
                            {item.notes&&<p className="text-xs text-neutral mt-2 italic">{item.notes}</p>}
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={()=>{setEditing(item);setForm({title:item.title,description:item.description,startTime:item.startTime,endTime:item.endTime,category:item.category,notes:item.notes,color:item.color});setShowForm(true);}}
                              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral hover:text-graphite transition-colors">
                              <EditIcon size={13}/>
                            </button>
                            <button onClick={()=>handleDelete(item._id)}
                              className="p-1.5 rounded-lg hover:bg-red-50 text-neutral hover:text-red-400 transition-colors">
                              <Trash2Icon size={13}/>
                            </button>
                            <div className="p-1.5 cursor-grab active:cursor-grabbing text-neutral opacity-50">
                              <GripVerticalIcon size={13}/>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Reorder.Item>
              );
            })}
          </Reorder.Group>
        </div>
      )}

      {/* Add/Edit Form Modal */}
      <AnimatePresence>
        {showForm&&(
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={e=>{if(e.target===e.currentTarget){setShowForm(false);setEditing(null);}}}>
            <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-7 max-h-[90vh] overflow-y-auto">
              <h2 className="font-serif text-2xl text-graphite mb-6">{editing?'Edit Activity':'New Activity'}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Title *</label>
                  <input value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))}
                    placeholder="e.g. Guest Arrival, Dinner, Ceremony…"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Start Time *</label>
                    <input type="time" value={form.startTime} onChange={e=>setForm(p=>({...p,startTime:e.target.value}))}
                      className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">End Time *</label>
                    <input type="time" value={form.endTime} onChange={e=>setForm(p=>({...p,endTime:e.target.value}))}
                      className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                  </div>
                </div>
                {form.startTime&&form.endTime&&toMin(form.endTime)>toMin(form.startTime)&&(
                  <p className="text-xs text-neutral flex items-center gap-1.5">
                    <ClockIcon size={11} style={{color:'#C9A24A'}}/> Duration: {dur(form.startTime,form.endTime)}
                  </p>
                )}
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-2">Category</label>
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORIES.map(cat=>{
                      const s=CAT_STYLES[cat];
                      return (
                        <button key={cat} onClick={()=>setForm(p=>({...p,category:cat}))}
                          className="py-2 px-1 rounded-xl text-xs font-medium border-2 transition-all flex flex-col items-center gap-1"
                          style={{borderColor:form.category===cat?s.color:'#E5E7EB',background:form.category===cat?s.bg:'transparent',color:form.category===cat?s.color:'#6B7280'}}>
                          <span className="truncate w-full text-center">{cat}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Description</label>
                  <textarea value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={2}
                    placeholder="Optional details about this activity…"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all resize-none"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Notes</label>
                  <input value={form.notes} onChange={e=>setForm(p=>({...p,notes:e.target.value}))}
                    placeholder="Internal notes (not visible to guests)…"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 py-3 text-graphite text-sm font-semibold rounded-xl disabled:opacity-60 transition-all"
                  style={{background:'#C9A24A'}}>
                  {saving?'Saving…':editing?'Save Changes':'Add Activity'}
                </button>
                <button onClick={()=>{setShowForm(false);setEditing(null);setForm({...EMPTY});}}
                  className="flex-1 py-3 border border-neutral-200 text-neutral text-sm rounded-xl">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
