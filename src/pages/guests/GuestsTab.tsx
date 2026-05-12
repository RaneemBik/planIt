import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon, Trash2Icon, CheckIcon, ClockIcon, XIcon, UserIcon,
  UploadIcon, MessageCircleIcon, UsersIcon, ChevronDownIcon,
  ChevronRightIcon, TagIcon, EditIcon, SearchIcon,
  UserPlusIcon, LinkIcon, QrCodeIcon, XCircleIcon
} from 'lucide-react';
import { useApp, Guest, GuestGroup } from '../../contexts/AppContext';
import { Link } from 'react-router-dom';

const GROUP_COLORS = ['#C9A24A','#10B981','#a78bfa','#f87171','#60a5fa','#f59e0b','#ec4899','#14b8a6'];
const PRESET_GROUPS = [
  { name:'Family',     category:'Family',     color:'#C9A24A' },
  { name:'Friends',    category:'Friends',    color:'#10B981' },
  { name:'Coworkers',  category:'Coworkers',  color:'#60a5fa' },
  { name:'VIP',        category:'VIP',        color:'#a78bfa' },
  { name:'Bride Side', category:'Bride Side', color:'#ec4899' },
  { name:'Groom Side', category:'Groom Side', color:'#14b8a6' },
];
const RSVP_STYLE: Record<string,{label:string;color:string;bg:string;icon:any}> = {
  accepted:{ label:'Accepted', color:'#10B981', bg:'rgba(16,185,129,0.10)', icon:CheckIcon },
  pending: { label:'Pending',  color:'#C9A24A', bg:'rgba(201,162,74,0.10)', icon:ClockIcon },
  rejected:{ label:'Declined', color:'#ef4444', bg:'rgba(239,68,68,0.10)',  icon:XIcon    },
};

const useToast = () => {
  const [msg, setMsg] = useState('');
  const show = (m:string)=>{ setMsg(m); setTimeout(()=>setMsg(''),2500); };
  return { msg, show };
};

export const GuestsTab: React.FC<{ eventId: string }> = ({ eventId }) => {
  const {
    getGuestsByEvent, addGuest, updateGuestRsvp, deleteGuest, importGuestsCSV, getWhatsAppLink,
    getGroups, createGroup, updateGroup, deleteGroup, assignGuestToGroup, unassignGuestFromGroup,
    getGuestQR,
  } = useApp();

  const [guests,   setGuests]   = useState<Guest[]>([]);
  const [groups,   setGroups]   = useState<GuestGroup[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [view,     setView]     = useState<'grouped'|'all'>('grouped');
  const [search,   setSearch]   = useState('');
  const [rsvpFilter, setRsvpFilter] = useState('all');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [addingTo, setAddingTo] = useState<string|null>(null);
  const [guestForm, setGuestForm] = useState({ name:'', phone:'', email:'' });
  const [saving,   setSaving]   = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [groupForm, setGroupForm] = useState({ name:'', color:'#C9A24A', category:'Custom' });
  const [editingGroup, setEditingGroup] = useState<GuestGroup|null>(null);
  const [qrGuest,  setQrGuest]  = useState<{guest:Guest;qrCode:string;rsvpUrl:string}|null>(null);
  const [qrLoading, setQrLoading] = useState<string|null>(null);
  const [csvLoading, setCsvLoading] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [g,gr] = await Promise.all([getGuestsByEvent(eventId), getGroups(eventId)]);
      setGuests(g); setGroups(gr);
      setExpandedGroups(new Set(gr.map((g:GuestGroup)=>g._id)));
    } catch(e:any) { setError(e.message); } finally { setLoading(false); }
  };

  useEffect(()=>{ load(); }, [eventId]);

  const handleAddGuest = async (groupId?:string) => {
    if (!guestForm.name.trim()) return;
    setSaving(true);
    try {
      const g = await addGuest({ eventId, name:guestForm.name.trim(), phone:guestForm.phone, email:guestForm.email, groupId:groupId||null });
      setGuests(p=>[g,...p]);
      if (groupId) setGroups(p=>p.map(gr=>gr._id===groupId?{...gr,guestCount:(gr.guestCount||0)+1}:gr));
      setGuestForm({name:'',phone:'',email:''}); setAddingTo(null);
    } catch(e:any) { setError(e.message); } finally { setSaving(false); }
  };

  const handleRsvp = async (guestId:string, status:Guest['status']) => {
    try { await updateGuestRsvp(guestId,status); setGuests(p=>p.map(g=>g._id===guestId?{...g,status,rsvp:status}:g)); }
    catch(e:any) { setError(e.message); }
  };

  const handleDeleteGuest = async (guestId:string) => {
    try { await deleteGuest(guestId); setGuests(p=>p.filter(g=>g._id!==guestId)); }
    catch(e:any) { setError(e.message); }
  };

  const handleCreateGroup = async () => {
    if (!groupForm.name.trim()) return;
    try {
      if (editingGroup) {
        const u = await updateGroup(editingGroup._id, groupForm);
        setGroups(p=>p.map(g=>g._id===editingGroup._id?{...g,...u}:g));
      } else {
        const g = await createGroup({ eventId, ...groupForm });
        setGroups(p=>[...p,g]);
        setExpandedGroups(p=>new Set([...p,g._id]));
      }
      setShowGroupModal(false); setGroupForm({name:'',color:'#C9A24A',category:'Custom'}); setEditingGroup(null);
    } catch(e:any) { setError(e.message); }
  };

  const handleDeleteGroup = async (groupId:string) => {
    try {
      await deleteGroup(groupId); setGroups(p=>p.filter(g=>g._id!==groupId));
      setGuests(p=>p.map(g=>{ const id=typeof g.groupId==='object'?(g.groupId as any)?._id:g.groupId; return id===groupId?{...g,groupId:null}:g; }));
    } catch(e:any) { setError(e.message); }
  };

  const handleMoveToGroup = async (guestId:string, newGId:string|null, oldGId:string|null) => {
    try {
      if (oldGId) await unassignGuestFromGroup(oldGId, guestId);
      if (newGId) await assignGuestToGroup(newGId, guestId);
      setGuests(p=>p.map(g=>g._id===guestId?{...g,groupId:newGId}:g));
    } catch(e:any) { setError(e.message); }
  };

  const handleWhatsApp = async (g:Guest) => {
    try { const link=await getWhatsAppLink(eventId,g._id); window.open(link,'_blank'); }
    catch(e:any) { setError(e.message); }
  };

  const handleCopyRsvpLink = (g:Guest) => {
    navigator.clipboard.writeText(`${window.location.origin}/rsvp/${g._id}`);
    toast.show('RSVP link copied!');
  };

  const handleShowQR = async (g:Guest) => {
    setQrLoading(g._id);
    try {
      const data = await getGuestQR(g._id);
      setQrGuest({ guest:g, qrCode:data.qrCode, rsvpUrl:data.checkinUrl });
    } catch(e:any) { setError(e.message); } finally { setQrLoading(null); }
  };

  const handleCSV = async (e:React.ChangeEvent<HTMLInputElement>, groupId?:string) => {
    const file=e.target.files?.[0]; if(!file) return;
    setCsvLoading(true);
    try { const r=await importGuestsCSV(eventId,file,groupId); await load(); toast.show(`Imported ${r.count} guests!`); }
    catch(err:any) { setError(err.message); } finally { setCsvLoading(false); e.target.value=''; }
  };

  const getGroupId = (g:Guest) => { if(!g.groupId) return null; return typeof g.groupId==='object'?(g.groupId as any)._id:g.groupId; };

  const filtered = guests.filter(g=>{
    const ms = !search||g.name.toLowerCase().includes(search.toLowerCase())||g.email.toLowerCase().includes(search.toLowerCase());
    const mr = rsvpFilter==='all'||g.status===rsvpFilter;
    return ms&&mr;
  });
  const ungrouped   = filtered.filter(g=>!getGroupId(g));
  const getGrpGuests = (gid:string)=>filtered.filter(g=>getGroupId(g)===gid);

  const total={total:guests.length,accepted:guests.filter(g=>g.status==='accepted').length,pending:guests.filter(g=>g.status==='pending').length,rejected:guests.filter(g=>g.status==='rejected').length,checkedIn:guests.filter(g=>g.checkedIn).length};

  if (loading) return <div className="flex items-center justify-center py-20"><motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:.8,ease:'linear'}} className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{borderTopColor:'#C9A24A'}}/></div>;

  return (
    <div className="space-y-5">
      <AnimatePresence>
        {toast.msg&&<motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl text-sm font-medium text-white shadow-lg" style={{background:'#10B981'}}>✓ {toast.msg}</motion.div>}
      </AnimatePresence>

      {error&&<div className="p-3 rounded-xl text-sm text-red-400 bg-red-50 border border-red-100 flex justify-between">{error}<button onClick={()=>setError('')}>✕</button></div>}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {[{l:'Total',v:total.total,c:'#6B7280',bg:'bg-neutral-50'},{l:'Confirmed',v:total.accepted,c:'#10B981',bg:'bg-emerald/5'},{l:'Pending',v:total.pending,c:'#C9A24A',bg:'bg-gold/5'},{l:'Declined',v:total.rejected,c:'#ef4444',bg:'bg-red-50'},{l:'Checked In',v:total.checkedIn,c:'#a78bfa',bg:'bg-purple-50'}].map(s=>(
          <div key={s.l} className={`${s.bg} rounded-2xl border border-neutral-100 p-4 text-center`}><p className="font-serif text-2xl md:text-3xl" style={{color:s.c}}>{s.v}</p><p className="text-xs text-neutral mt-1">{s.l}</p></div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-neutral-100 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[160px]">
            <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search guests…" className="w-full pl-9 pr-4 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
          </div>
          <select value={rsvpFilter} onChange={e=>setRsvpFilter(e.target.value)} className="px-3 py-2.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold bg-white text-graphite transition-all">
            <option value="all">All RSVP</option><option value="accepted">Accepted</option><option value="pending">Pending</option><option value="rejected">Declined</option>
          </select>
          <div className="flex rounded-xl overflow-hidden border border-neutral-200">
            {[{k:'grouped',l:'Groups'},{k:'all',l:'All'}].map(v=>(
              <button key={v.k} onClick={()=>setView(v.k as any)} className="px-3 py-2 text-xs font-semibold transition-all" style={{background:view===v.k?'#C9A24A':'transparent',color:view===v.k?'#111':'#6B7280'}}>{v.l}</button>
            ))}
          </div>
          <button onClick={()=>{setEditingGroup(null);setGroupForm({name:'',color:'#C9A24A',category:'Custom'});setShowGroupModal(true);}} className="flex items-center gap-2 border border-neutral-200 text-neutral text-xs font-semibold px-3 py-2.5 rounded-xl hover:border-gold/50 hover:text-gold transition-all">
            <UsersIcon size={13}/> New Group
          </button>
          <label className={`flex items-center gap-2 border border-neutral-200 text-neutral text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer hover:border-gold/50 hover:text-gold transition-all ${csvLoading?'opacity-50':''}`}>
            <UploadIcon size={13}/>{csvLoading?'Importing…':'Import CSV'}<input type="file" accept=".csv,.txt" className="hidden" onChange={e=>handleCSV(e)} disabled={csvLoading}/>
          </label>
          <button onClick={()=>setAddingTo('ungrouped')} className="flex items-center gap-2 text-graphite text-xs font-semibold px-4 py-2.5 rounded-xl hover:shadow-gold transition-all" style={{background:'#C9A24A'}}>
            <PlusIcon size={13}/> Add Guest
          </button>
        </div>
      </div>

      {/* Grouped view */}
      {view==='grouped'&&(
        <div className="space-y-4">
          {groups.map(group=>{
            const gGuests=getGrpGuests(group._id); const isOpen=expandedGroups.has(group._id);
            const acc=gGuests.filter(g=>g.status==='accepted').length, pen=gGuests.filter(g=>g.status==='pending').length, rej=gGuests.filter(g=>g.status==='rejected').length;
            return (
              <motion.div key={group._id} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
                <div className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-neutral-50 transition-colors" onClick={()=>setExpandedGroups(p=>{const n=new Set(p); n.has(group._id)?n.delete(group._id):n.add(group._id); return n;})}>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{background:group.color}}/>
                    <span className="font-semibold text-sm text-graphite">{group.name}</span>
                    <span className="text-xs text-neutral">({gGuests.length})</span>
                    <div className="hidden sm:flex items-center gap-1.5 ml-1">
                      {acc>0&&<span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:'rgba(16,185,129,0.1)',color:'#10B981'}}>{acc} confirmed</span>}
                      {pen>0&&<span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:'rgba(201,162,74,0.1)',color:'#C9A24A'}}>{pen} ⏳</span>}
                      {rej>0&&<span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{background:'rgba(239,68,68,0.1)',color:'#ef4444'}}>{rej} declined</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={e=>{e.stopPropagation();setEditingGroup(group);setGroupForm({name:group.name,color:group.color,category:group.category});setShowGroupModal(true);}} className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral hover:text-gold transition-colors"><EditIcon size={12}/></button>
                    <button onClick={e=>{e.stopPropagation();handleDeleteGroup(group._id);}} className="p-1.5 rounded-lg hover:bg-red-50 text-neutral hover:text-red-400 transition-colors"><Trash2Icon size={12}/></button>
                    <button onClick={e=>{e.stopPropagation();setAddingTo(group._id);}} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg font-medium transition-all" style={{background:'rgba(201,162,74,0.15)',color:'#C9A24A'}}><UserPlusIcon size={11}/> Add</button>
                    {isOpen?<ChevronDownIcon size={14} className="text-neutral"/>:<ChevronRightIcon size={14} className="text-neutral"/>}
                  </div>
                </div>
                <AnimatePresence>
                  {addingTo===group._id&&(
                    <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="px-5 pb-3 border-t border-neutral-100 bg-gold/3">
                      <div className="pt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                        {[{k:'name',p:'Name *',t:'text'},{k:'phone',p:'Phone',t:'tel'},{k:'email',p:'Email',t:'email'}].map(({k,p,t})=>(
                          <input key={k} type={t} placeholder={p} value={(guestForm as any)[k]} onChange={e=>setGuestForm(prev=>({...prev,[k]:e.target.value}))} className="px-3 py-2 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button onClick={()=>handleAddGuest(group._id)} disabled={saving} className="px-4 py-2 text-graphite text-xs font-semibold rounded-xl" style={{background:'#C9A24A'}}>{saving?'Adding…':'Add Guest'}</button>
                        <button onClick={()=>{setAddingTo(null);setGuestForm({name:'',phone:'',email:''}); }} className="px-4 py-2 border border-neutral-200 text-neutral text-xs rounded-xl">Cancel</button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <AnimatePresence>
                  {isOpen&&(
                    <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}}>
                      {gGuests.length===0?<div className="text-center py-8 border-t border-neutral-100"><p className="text-neutral text-xs">No guests in this group.</p></div>:(
                        <div className="divide-y divide-neutral-50">
                          {gGuests.map((g,i)=><GuestRow key={g._id} guest={g} index={i} groups={groups} onRsvp={handleRsvp} onDelete={handleDeleteGuest} onWhatsApp={handleWhatsApp} onCopyLink={handleCopyRsvpLink} onShowQR={handleShowQR} qrLoading={qrLoading} onMove={handleMoveToGroup} groupId={group._id} color={group.color}/>)}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

          {/* Ungrouped */}
          {(ungrouped.length>0||addingTo==='ungrouped')&&(
            <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
                <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-neutral-300"/><span className="font-semibold text-sm text-graphite">Ungrouped</span><span className="text-xs text-neutral">({ungrouped.length})</span></div>
                <button onClick={()=>setAddingTo('ungrouped')} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg font-medium" style={{background:'rgba(201,162,74,0.12)',color:'#C9A24A'}}><UserPlusIcon size={11}/> Add</button>
              </div>
              <AnimatePresence>
                {addingTo==='ungrouped'&&(
                  <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} className="px-5 pb-3 pt-3 bg-gold/3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-2">
                      {[{k:'name',p:'Name *',t:'text'},{k:'phone',p:'Phone',t:'tel'},{k:'email',p:'Email',t:'email'}].map(({k,p,t})=>(
                        <input key={k} type={t} placeholder={p} value={(guestForm as any)[k]} onChange={e=>setGuestForm(prev=>({...prev,[k]:e.target.value}))} className="px-3 py-2 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={()=>handleAddGuest()} disabled={saving} className="px-4 py-2 text-graphite text-xs font-semibold rounded-xl" style={{background:'#C9A24A'}}>{saving?'Adding…':'Add Guest'}</button>
                      <button onClick={()=>{setAddingTo(null);setGuestForm({name:'',phone:'',email:''});}} className="px-4 py-2 border border-neutral-200 text-neutral text-xs rounded-xl">Cancel</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div className="divide-y divide-neutral-50">
                {ungrouped.map((g,i)=><GuestRow key={g._id} guest={g} index={i} groups={groups} onRsvp={handleRsvp} onDelete={handleDeleteGuest} onWhatsApp={handleWhatsApp} onCopyLink={handleCopyRsvpLink} onShowQR={handleShowQR} qrLoading={qrLoading} onMove={handleMoveToGroup} groupId={null} color="#9CA3AF"/>)}
              </div>
            </div>
          )}

          {groups.length===0&&guests.length===0&&(
            <div className="bg-white rounded-2xl border border-neutral-100 p-12 text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{background:'rgba(201,162,74,0.1)',border:'1px solid rgba(201,162,74,0.2)'}}><UsersIcon size={24} style={{color:'#C9A24A'}}/></div>
              <h3 className="font-serif text-xl text-graphite mb-2">No guests yet</h3>
              <p className="text-neutral text-sm mb-6 max-w-xs mx-auto">Create groups to organise guests, or add them directly.</p>
              <div className="flex items-center justify-center gap-3">
                <button onClick={()=>setShowGroupModal(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border border-neutral-200 hover:border-gold/50 hover:text-gold transition-all text-neutral"><UsersIcon size={14}/> Create Group</button>
                <button onClick={()=>setAddingTo('ungrouped')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-graphite hover:shadow-gold transition-all" style={{background:'#C9A24A'}}><PlusIcon size={14}/> Add Guest</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* All guests flat view */}
      {view==='all'&&(
        <div className="bg-white rounded-2xl border border-neutral-100">
          <div className="divide-y divide-neutral-50">
            {filtered.length===0?<div className="text-center py-12"><UserIcon size={32} className="text-neutral mx-auto mb-3" strokeWidth={1}/><p className="text-neutral text-sm">No guests found.</p></div>
              :filtered.map((g,i)=><GuestRow key={g._id} guest={g} index={i} groups={groups} onRsvp={handleRsvp} onDelete={handleDeleteGuest} onWhatsApp={handleWhatsApp} onCopyLink={handleCopyRsvpLink} onShowQR={handleShowQR} qrLoading={qrLoading} onMove={handleMoveToGroup} groupId={getGroupId(g)} color="#C9A24A"/>)}
          </div>
        </div>
      )}

      {/* Group modal */}
      <AnimatePresence>
        {showGroupModal&&(
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={e=>{if(e.target===e.currentTarget){setShowGroupModal(false);setEditingGroup(null);}}}>
            <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}} className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-7">
              <h2 className="font-serif text-2xl text-graphite mb-6">{editingGroup?'Edit Group':'New Group'}</h2>
              {!editingGroup&&(
                <div className="mb-5"><p className="text-xs text-neutral uppercase tracking-widest mb-2">Quick presets</p>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_GROUPS.map(p=>(
                      <button key={p.name} onClick={()=>setGroupForm({name:p.name,color:p.color,category:p.category})} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all" style={{borderColor:groupForm.name===p.name?p.color:'#E5E7EB',background:groupForm.name===p.name?p.color+'18':'transparent',color:groupForm.name===p.name?p.color:'#6B7280'}}>
                        <div className="w-2 h-2 rounded-full" style={{background:p.color}}/>{p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="space-y-4">
                <div><label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Name</label>
                  <input value={groupForm.name} onChange={e=>setGroupForm(p=>({...p,name:e.target.value}))} placeholder="Group name…" className="w-full px-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold transition-all"/></div>
                <div><label className="block text-xs font-semibold text-neutral uppercase tracking-widest mb-1.5">Color</label>
                  <div className="flex gap-2.5 flex-wrap">
                    {GROUP_COLORS.map(c=><button key={c} onClick={()=>setGroupForm(p=>({...p,color:c}))} className="w-8 h-8 rounded-full border-2 transition-all" style={{background:c,borderColor:groupForm.color===c?'#111':'transparent',transform:groupForm.color===c?'scale(1.2)':'scale(1)'}}/>)}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleCreateGroup} className="flex-1 py-3 text-graphite text-sm font-semibold rounded-xl" style={{background:'#C9A24A'}}>{editingGroup?'Save':'Create Group'}</button>
                <button onClick={()=>{setShowGroupModal(false);setEditingGroup(null);}} className="flex-1 py-3 border border-neutral-200 text-neutral text-sm rounded-xl">Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Modal */}
      <AnimatePresence>
        {qrGuest&&(
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={e=>{if(e.target===e.currentTarget) setQrGuest(null);}}>
            <motion.div initial={{scale:.95,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:.95,opacity:0}} className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-7 text-center">
              <div className="flex items-center justify-between mb-5">
                <div className="text-left"><h3 className="font-serif text-xl text-graphite">{qrGuest.guest.name}</h3><p className="text-xs text-neutral">Personal QR Check-In Code</p></div>
                <button onClick={()=>setQrGuest(null)} className="p-2 rounded-xl hover:bg-neutral-100 transition-colors"><XCircleIcon size={18} className="text-neutral"/></button>
              </div>
              <div className="rounded-2xl overflow-hidden border-4 border-neutral-100 inline-block mb-4">
                <img src={qrGuest.qrCode} alt="QR Code" className="w-52 h-52"/>
              </div>
              <p className="text-xs text-neutral mb-4 leading-relaxed">Show this QR code at the event entrance for instant check-in. Each guest has a unique code.</p>
              <div className="flex gap-2">
                <button onClick={()=>{navigator.clipboard.writeText(qrGuest.rsvpUrl);toast.show('Link copied!');}} className="flex-1 py-2.5 rounded-xl text-xs font-semibold border border-neutral-200 text-neutral hover:border-gold/50 hover:text-gold transition-all">Copy Link</button>
                <button onClick={()=>{ const a=document.createElement('a'); a.href=qrGuest.qrCode; a.download=`qr-${qrGuest.guest.name}.png`; a.click(); }} className="flex-1 py-2.5 rounded-xl text-xs font-semibold text-graphite" style={{background:'#C9A24A'}}>Download QR</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// GuestRow - links ALWAYS visible beside dropdown (not hidden on hover)
const GuestRow: React.FC<{
  guest:Guest; index:number; groups:GuestGroup[];
  onRsvp:(id:string,s:Guest['status'])=>void; onDelete:(id:string)=>void;
  onWhatsApp:(g:Guest)=>void; onCopyLink:(g:Guest)=>void;
  onShowQR:(g:Guest)=>void; qrLoading:string|null;
  onMove:(gId:string,newGId:string|null,oldGId:string|null)=>void;
  groupId:string|null; color:string;
}> = ({ guest, index, groups, onRsvp, onDelete, onWhatsApp, onCopyLink, onShowQR, qrLoading, onMove, groupId, color }) => {
  const style = RSVP_STYLE[guest.status]||RSVP_STYLE.pending;
  const Icon  = style.icon;
  const [showMove, setShowMove] = useState(false);

  return (
    <motion.div initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{delay:index*.025}} className="flex items-center gap-3 px-5 py-3.5 hover:bg-neutral-50 transition-colors group relative">
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0" style={{background:guest.checkedIn?'#10B981':color}}>
        {guest.name[0].toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-graphite">{guest.name}</p>
          {guest.checkedIn&&<span className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{background:'rgba(16,185,129,0.1)',color:'#10B981'}}>Checked In</span>}
        </div>
        <p className="text-xs text-neutral truncate">{guest.phone||guest.email||'No contact'}</p>
      </div>
      {/* Links always visible beside dropdown */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className="hidden md:flex items-center gap-1 text-xs px-2 py-1 rounded-full font-medium" style={{background:style.bg,color:style.color}}><Icon size={9}/>{style.label}</span>
        <select value={guest.status} onChange={e=>onRsvp(guest._id,e.target.value as Guest['status'])} className="text-xs border border-neutral-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-gold bg-white transition-all">
          <option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Declined</option>
        </select>
        {/* Always visible action links */}
        <button onClick={()=>onShowQR(guest)} disabled={qrLoading===guest._id} title="QR Code" className="p-1.5 rounded-lg hover:bg-purple-50 transition-all disabled:opacity-50">
          <QrCodeIcon size={13} className="text-purple-500"/>
        </button>
        <button onClick={()=>onCopyLink(guest)} title="Copy RSVP link" className="p-1.5 rounded-lg hover:bg-blue-50 transition-all"><LinkIcon size={13} className="text-blue-400"/></button>
        <button onClick={()=>onWhatsApp(guest)} title="WhatsApp" className="p-1.5 rounded-lg hover:bg-green-50 transition-all"><MessageCircleIcon size={13} className="text-green-500"/></button>
        <div className="relative">
          <button onClick={()=>setShowMove(p=>!p)} title="Move group" className="p-1.5 rounded-lg hover:bg-gold/10 transition-all"><TagIcon size={13} className="text-gold"/></button>
          <AnimatePresence>
            {showMove&&(
              <motion.div initial={{opacity:0,scale:.95}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.95}} className="absolute right-0 top-7 z-30 bg-white rounded-xl shadow-xl border border-neutral-100 py-1 min-w-[150px]" onMouseLeave={()=>setShowMove(false)}>
                <p className="px-3 py-1.5 text-xs text-neutral font-semibold uppercase tracking-widest">Move to</p>
                {groupId&&<button onClick={()=>{onMove(guest._id,null,groupId);setShowMove(false);}} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-left hover:bg-neutral-50 text-neutral"><div className="w-2 h-2 rounded-full bg-neutral-300"/> Ungrouped</button>}
                {groups.filter(g=>g._id!==groupId).map(g=>(
                  <button key={g._id} onClick={()=>{onMove(guest._id,g._id,groupId);setShowMove(false);}} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-left hover:bg-neutral-50 text-graphite">
                    <div className="w-2 h-2 rounded-full" style={{background:g.color}}/>{g.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button onClick={()=>onDelete(guest._id)} className="p-1.5 rounded-lg hover:bg-red-50 transition-all"><Trash2Icon size={13} className="text-red-400"/></button>
      </div>
    </motion.div>
  );
};
