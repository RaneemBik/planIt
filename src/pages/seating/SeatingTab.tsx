import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon, Trash2Icon, ZapIcon, RefreshCwIcon, UsersIcon,
  CheckCircleIcon, LayoutGridIcon, EditIcon
} from 'lucide-react';
import { useApp, EventTable, Guest, GuestGroup } from '../../contexts/AppContext';

const TABLE_CATS = ['General','VIP','Family','Friends','Bride Side','Groom Side'] as const;
const CAT: Record<string,{color:string;bg:string;border:string}> = {
  VIP:        {color:'#a78bfa',bg:'rgba(167,139,250,0.10)',border:'rgba(167,139,250,0.35)'},
  Family:     {color:'#C9A24A',bg:'rgba(201,162,74,0.10)', border:'rgba(201,162,74,0.35)' },
  Friends:    {color:'#10B981',bg:'rgba(16,185,129,0.10)', border:'rgba(16,185,129,0.35)' },
  'Bride Side':{color:'#ec4899',bg:'rgba(236,72,153,0.10)',border:'rgba(236,72,153,0.35)'},
  'Groom Side':{color:'#14b8a6',bg:'rgba(20,184,166,0.10)',border:'rgba(20,184,166,0.35)'},
  General:    {color:'#6B7280',bg:'rgba(107,114,128,0.07)',border:'rgba(107,114,128,0.22)'},
};

export const SeatingTab: React.FC<{ eventId: string }> = ({ eventId }) => {
  const { getTables, createTable, updateTable, deleteTable, assignSeat, unassignSeat, autoAssign, resetSeating, getGuestsByEvent, getGroups } = useApp();

  const [tables,  setTables]  = useState<EventTable[]>([]);
  const [guests,  setGuests]  = useState<Guest[]>([]);
  const [groups,  setGroups]  = useState<GuestGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [autoRunning, setAutoRunning] = useState(false);
  const [autoResult,  setAutoResult]  = useState<{assigned:number;unassigned:number}|null>(null);
  const [dragging,    setDragging]    = useState<Guest|null>(null);
  const [dragOver,    setDragOver]    = useState<{tableId:string;seatNumber:number}|null>(null);
  const [showModal,   setShowModal]   = useState(false);
  const [editingTbl,  setEditingTbl]  = useState<EventTable|null>(null);
  const [form, setForm] = useState({tableName:'',category:'General',maxSeats:'8'});
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [t,g,gr] = await Promise.all([getTables(eventId), getGuestsByEvent(eventId), getGroups(eventId)]);
      setTables(t); setGuests(g); setGroups(gr);
    } catch(e:any) { setError(e.message); }
    finally { setLoading(false); }
  }, [eventId]);

  useEffect(() => { load(); }, [load]);

  const assignedIds = new Set(tables.flatMap(t => t.seats.filter(s=>s.guestId).map(s=>s.guestId!)));
  const unassigned  = guests.filter(g => !assignedIds.has(g._id));
  const totalSeats  = tables.reduce((s,t)=>s+t.maxSeats,0);
  const occupied    = tables.reduce((s,t)=>s+t.seats.filter(x=>x.guestId).length,0);

  const getGrp = (g: Guest) => {
    if (!g.groupId) return null;
    const id = typeof g.groupId==='object'?(g.groupId as any)._id:g.groupId;
    return groups.find(gr=>gr._id===id)||null;
  };

  const handleSaveTable = async () => {
    if (!form.tableName.trim()) return;
    setSaving(true);
    try {
      if (editingTbl) {
        // Support updating maxSeats too
        const u = await updateTable(editingTbl._id,{tableName:form.tableName,category:form.category,maxSeats:Number(form.maxSeats)});
        setTables(p=>p.map(t=>t._id===editingTbl._id?u:t));
      } else {
        const t = await createTable({eventId,...form,maxSeats:Number(form.maxSeats)});
        setTables(p=>[...p,t]);
      }
      setShowModal(false); setEditingTbl(null); setForm({tableName:'',category:'General',maxSeats:'8'});
    } catch(e:any) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDrop = async (tableId:string, seatNumber:number) => {
    if (!dragging) return;
    const tbl  = tables.find(t=>t._id===tableId);
    const seat = tbl?.seats.find(s=>s.seatNumber===seatNumber);
    if (seat?.guestId) { setDragging(null); setDragOver(null); return; }
    try {
      const updated = await assignSeat(tableId, dragging._id, seatNumber);
      setTables(p=>p.map(t=>t._id===tableId?updated:t));
    } catch(e:any) { setError(e.message); }
    finally { setDragging(null); setDragOver(null); }
  };

  const handleUnassign = async (tableId:string, guestId:string) => {
    try {
      const updated = await unassignSeat(tableId, guestId);
      setTables(p=>p.map(t=>t._id===tableId?updated:t));
    } catch(e:any) { setError(e.message); }
  };

  const handleAuto = async () => {
    setAutoRunning(true); setAutoResult(null); setError('');
    try {
      const res:any = await autoAssign(eventId);
      // Immediately set tables from response to avoid stale state crash
      if (res.data && Array.isArray(res.data)) {
        setTables(res.data);
      }
      // Reload guests too to get updated seat assignments
      const updatedGuests = await getGuestsByEvent(eventId);
      setGuests(updatedGuests);
      setAutoResult({assigned:res.assigned??0,unassigned:res.unassigned??0});
      setTimeout(()=>setAutoResult(null),4000);
    } catch(e:any) { setError(e.message || 'Auto-assign failed'); }
    finally { setAutoRunning(false); }
  };

  const handleReset = async () => {
    try {
      await resetSeating(eventId);
      await load();
    } catch(e:any) { setError(e.message); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}}
        className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{borderTopColor:'#C9A24A'}}/>
    </div>
  );

  return (
    <div className="space-y-5">
      {error && <div className="p-3 rounded-xl text-sm text-red-400 bg-red-50 border border-red-100 flex justify-between">{error}<button onClick={()=>setError('')}>✕</button></div>}

      {/* Header */}
      <div className="bg-graphite rounded-2xl p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-neutral-light text-xs uppercase tracking-widest mb-3">Seating Planner</p>
            <div className="flex items-center gap-6 flex-wrap">
              {[
                {l:'Tables',   v:tables.length,              c:'#C9A24A'},
                {l:'Seats',    v:totalSeats,                  c:'#C9A24A'},
                {l:'Occupied', v:occupied,                    c:'#10B981'},
                {l:'Free',     v:totalSeats-occupied,         c:'#a78bfa'},
                {l:'Unassigned guests',v:unassigned.length,  c:unassigned.length>0?'#f87171':'#10B981'},
              ].map(s=>(
                <div key={s.l}>
                  <p className="font-serif text-2xl" style={{color:s.c}}>{s.v}</p>
                  <p className="text-neutral-light text-xs">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-neutral-light hover:border-white/30 transition-all">
              <RefreshCwIcon size={13}/> Reset
            </button>
            <button onClick={()=>{setEditingTbl(null);setForm({tableName:'',category:'General',maxSeats:'8'});setShowModal(true);}}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/20 text-white hover:border-gold/50 hover:text-gold transition-all">
              <PlusIcon size={13}/> Add Table
            </button>
            <button onClick={handleAuto} disabled={autoRunning||tables.length===0}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-graphite disabled:opacity-50 transition-all"
              style={{background:'#C9A24A'}}>
              {autoRunning?(
                <><motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}}
                  className="w-3.5 h-3.5 border-2 border-graphite/30 rounded-full" style={{borderTopColor:'#111'}}/>Running…</>
              ):(<><ZapIcon size={13}/> Auto Assign</>)}
            </button>
          </div>
        </div>
        {totalSeats>0&&(
          <div className="mt-4">
            <div className="flex justify-between text-xs text-neutral-light mb-1.5">
              <span>Capacity</span><span>{occupied}/{totalSeats} filled</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div className="h-full rounded-full" initial={{width:0}}
                animate={{width:`${totalSeats>0?(occupied/totalSeats)*100:0}%`}}
                transition={{duration:.8,ease:'easeOut'}}
                style={{background:'linear-gradient(90deg,#C9A24A,#10B981)'}}/>
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {autoResult&&(
          <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            className="p-4 rounded-xl border flex items-center gap-3"
            style={{background:'rgba(16,185,129,0.08)',borderColor:'rgba(16,185,129,0.3)'}}>
            <CheckCircleIcon size={16} className="text-emerald flex-shrink-0"/>
            <p className="text-sm text-emerald font-medium">
              Auto-assigned {autoResult.assigned} guests · {autoResult.unassigned} unassigned (insufficient seats)
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Tables */}
        <div className="lg:col-span-3">
          {tables.length===0?(
            <div className="bg-white rounded-2xl border border-neutral-100 p-14 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{background:'rgba(201,162,74,0.1)',border:'1px solid rgba(201,162,74,0.2)'}}>
                <LayoutGridIcon size={24} style={{color:'#C9A24A'}}/>
              </div>
              <h3 className="font-serif text-xl text-graphite mb-2">No tables yet</h3>
              <p className="text-neutral text-sm mb-5">Create tables to start arranging guests.</p>
              <button onClick={()=>setShowModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-graphite"
                style={{background:'#C9A24A'}}>
                <PlusIcon size={14}/> Create First Table
              </button>
            </div>
          ):(
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tables.map(table=>{
                const cs      = CAT[table.category]||CAT.General;
                const occ     = table.seats.filter(s=>s.guestId).length;
                const pct     = Math.round((occ/table.maxSeats)*100);
                return (
                  <motion.div key={table._id} layout initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}}
                    className="bg-white rounded-2xl border overflow-hidden" style={{borderColor:cs.border}}>
                    {/* Header */}
                    <div className="px-5 py-3.5 flex items-center justify-between border-b" style={{background:cs.bg,borderColor:cs.border}}>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold" style={{color:cs.color}}>{table.tableName}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full border"
                          style={{borderColor:cs.border,color:cs.color,background:'white'}}>
                          {table.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-medium" style={{color:cs.color}}>{occ}/{table.maxSeats}</span>
                        <button onClick={()=>{setEditingTbl(table);setForm({tableName:table.tableName,category:table.category,maxSeats:String(table.maxSeats)});setShowModal(true);}}
                          className="p-1 rounded hover:bg-white/60 transition-colors">
                          <EditIcon size={12} style={{color:cs.color}}/>
                        </button>
                        <button onClick={async()=>{try{await deleteTable(table._id);setTables(p=>p.filter(t=>t._id!==table._id));}catch(e:any){setError(e.message);}}}
                          className="p-1 rounded hover:bg-red-50 transition-colors">
                          <Trash2Icon size={12} className="text-red-400"/>
                        </button>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1" style={{background:'rgba(0,0,0,0.05)'}}>
                      <div className="h-full rounded-r transition-all duration-500" style={{width:`${pct}%`,background:cs.color}}/>
                    </div>
                    {/* Seats */}
                    <div className="p-4 grid grid-cols-4 gap-2">
                      {table.seats.map(seat=>{
                        const isOver    = dragOver?.tableId===table._id&&dragOver?.seatNumber===seat.seatNumber;
                        const gHere     = seat.guestId?guests.find(g=>g._id===seat.guestId):null;
                        const grp       = gHere?getGrp(gHere):null;
                        if (seat.guestId) return (
                          <div key={seat._id} draggable
                            onDragStart={()=>setDragging(gHere!)}
                            onDragEnd={()=>{setDragging(null);setDragOver(null);}}
                            className="relative group cursor-grab active:cursor-grabbing">
                            <div className="flex flex-col items-center gap-1 p-2 rounded-xl border transition-all"
                              style={{background:grp?grp.color+'18':'rgba(201,162,74,0.08)',borderColor:grp?grp.color+'50':'rgba(201,162,74,0.3)'}}>
                              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                                style={{background:grp?.color||'#C9A24A'}}>
                                {(seat.guestName||'?')[0].toUpperCase()}
                              </div>
                              <p className="text-[10px] text-graphite font-medium truncate w-full text-center leading-tight">
                                {seat.guestName?.split(' ')[0]||'Guest'}
                              </p>
                              <span className="text-[9px] text-neutral">{seat.seatNumber}</span>
                            </div>
                            <button onClick={()=>handleUnassign(table._id,seat.guestId!)}
                              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-400 text-white opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-[9px]">✕</button>
                          </div>
                        );
                        return (
                          <div key={seat._id}
                            onDragOver={e=>{e.preventDefault();setDragOver({tableId:table._id,seatNumber:seat.seatNumber});}}
                            onDragLeave={()=>setDragOver(null)}
                            onDrop={()=>handleDrop(table._id,seat.seatNumber)}
                            className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 border-dashed transition-all"
                            style={{
                              borderColor:isOver?cs.color:'rgba(0,0,0,0.1)',
                              background: isOver?cs.bg:'transparent',
                              transform:  isOver?'scale(1.06)':'scale(1)',
                            }}>
                            <div className="w-7 h-7 rounded-full border-2 border-dashed flex items-center justify-center"
                              style={{borderColor:isOver?cs.color:'rgba(0,0,0,0.15)'}}>
                              <PlusIcon size={10} style={{color:isOver?cs.color:'#D1D5DB'}}/>
                            </div>
                            <span className="text-[9px]" style={{color:isOver?cs.color:'#D1D5DB'}}>{seat.seatNumber}</span>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Unassigned panel */}
        <div>
          <div className="bg-white rounded-2xl border border-neutral-100 sticky top-4">
            <div className="px-4 py-3.5 border-b border-neutral-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-graphite">Unassigned</h3>
                <p className="text-xs text-neutral">{unassigned.length} guests</p>
              </div>
              {unassigned.length>0&&(
                <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                  style={{background:'#ef4444'}}>{unassigned.length}</div>
              )}
            </div>
            <div className="p-3 max-h-[480px] overflow-y-auto space-y-1.5">
              {unassigned.length===0?(
                <div className="text-center py-8">
                  <CheckCircleIcon size={24} className="text-emerald mx-auto mb-2"/>
                  <p className="text-xs text-neutral">All guests seated!</p>
                </div>
              ):unassigned.map(g=>{
                const grp = getGrp(g);
                return (
                  <div key={g._id} draggable
                    onDragStart={()=>setDragging(g)}
                    onDragEnd={()=>{setDragging(null);setDragOver(null);}}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl border cursor-grab active:cursor-grabbing select-none transition-all ${dragging?._id===g._id?'opacity-40 scale-95':''}`}
                    style={{background:grp?grp.color+'0d':'rgba(0,0,0,0.02)',borderColor:grp?grp.color+'40':'#E5E7EB'}}>
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                      style={{background:grp?.color||'#9CA3AF'}}>
                      {g.name[0].toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-graphite truncate">{g.name}</p>
                      {grp&&<p className="text-[10px] truncate" style={{color:grp.color}}>{grp.name}</p>}
                    </div>
                    <svg width="10" height="14" className="opacity-30 flex-shrink-0"><circle cx="3" cy="3" r="1.5" fill="#6B7280"/><circle cx="7" cy="3" r="1.5" fill="#6B7280"/><circle cx="3" cy="7" r="1.5" fill="#6B7280"/><circle cx="7" cy="7" r="1.5" fill="#6B7280"/><circle cx="3" cy="11" r="1.5" fill="#6B7280"/><circle cx="7" cy="11" r="1.5" fill="#6B7280"/></svg>
                  </div>
                );
              })}
            </div>
            {unassigned.length>0&&(
              <div className="p-3 border-t border-neutral-100">
                <p className="text-[11px] text-neutral text-center leading-relaxed">
                  Drag guests onto empty seats, or use <strong>Auto Assign</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {showModal&&(
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
            onClick={e=>{if(e.target===e.currentTarget){setShowModal(false);setEditingTbl(null);}}}>
            <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-7">
              <h2 className="font-serif text-2xl text-graphite mb-6">{editingTbl?'Edit Table':'New Table'}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Table Name</label>
                  <input value={form.tableName} onChange={e=>setForm(p=>({...p,tableName:e.target.value}))}
                    placeholder="e.g. Table 1, VIP Table, Head Table…"
                    className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-2">Category</label>
                  <div className="grid grid-cols-3 gap-2">
                    {TABLE_CATS.map(cat=>{
                      const s=CAT[cat];
                      return (
                        <button key={cat} onClick={()=>setForm(p=>({...p,category:cat}))}
                          className="py-2 px-2 rounded-xl text-xs font-medium border-2 transition-all"
                          style={{borderColor:form.category===cat?s.color:'#E5E7EB',background:form.category===cat?s.bg:'transparent',color:form.category===cat?s.color:'#6B7280'}}>
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {/* Always show seat count editor - both new and editing */}
                <div>
                  <label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-2">
                    Number of Seats {editingTbl && <span className="text-gold normal-case font-normal">(editing will resize)</span>}
                  </label>
                  <div className="flex gap-2 flex-wrap items-center">
                    {[4,6,8,10,12].map(n=>(
                      <button key={n} onClick={()=>setForm(p=>({...p,maxSeats:String(n)}))}
                        className="w-11 h-10 rounded-xl text-sm font-semibold border-2 transition-all"
                        style={{borderColor:form.maxSeats===String(n)?'#C9A24A':'#E5E7EB',background:form.maxSeats===String(n)?'rgba(201,162,74,0.12)':'transparent',color:form.maxSeats===String(n)?'#C9A24A':'#6B7280'}}>
                        {n}
                      </button>
                    ))}
                    <input type="number" value={form.maxSeats} onChange={e=>setForm(p=>({...p,maxSeats:e.target.value}))} min={1} max={30}
                      className="w-20 px-3 py-2 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold text-center transition-all"/>
                  </div>
                  {editingTbl && (
                    <p className="text-xs text-neutral mt-1.5">Current: {editingTbl.maxSeats} seats. Assigned guests will be kept if their seat number still exists.</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveTable} disabled={saving}
                  className="flex-1 py-3 text-graphite text-sm font-semibold rounded-xl disabled:opacity-60 transition-all"
                  style={{background:'#C9A24A'}}>
                  {saving?'Saving…':editingTbl?'Save Changes':'Create Table'}
                </button>
                <button onClick={()=>{setShowModal(false);setEditingTbl(null);}}
                  className="flex-1 py-3 border border-neutral-200 text-neutral text-sm rounded-xl">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
