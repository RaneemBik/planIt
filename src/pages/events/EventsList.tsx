import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlusIcon, SearchIcon, MapPinIcon, UsersIcon, WalletIcon, CalendarIcon, Trash2Icon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const TYPE_COLORS: Record<string,string> = { wedding:'#C9A24A', birthday:'#a78bfa', party:'#f87171', meeting:'#10B981' };
const TYPE_BG:    Record<string,string> = { wedding:'bg-gold/10', birthday:'bg-purple-100', party:'bg-red-50', meeting:'bg-emerald/10' };

export const EventsList: React.FC = () => {
  const { events, eventsLoading, fetchEvents, deleteEvent } = useApp();
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('all');
  const [deleting,setDeleting] = useState<string|null>(null);

  useEffect(()=>{ fetchEvents(); },[]);

  const filtered = events.filter(e=>{
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase())||e.location.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter==='all'||e.type===filter;
    return matchSearch && matchFilter;
  });

  const handleDelete = async(id:string)=>{
    
    setDeleting(id);
    try{ await deleteEvent(id); }catch(err:any){ console.error(err.message); }
    finally{ setDeleting(null); }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:.4 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-serif text-3xl md:text-4xl text-graphite">Events</h1>
          <p className="text-neutral text-sm mt-1">{events.length} total events</p>
        </div>
        <Link to="/events/create" className="flex items-center gap-2 text-graphite font-semibold px-5 py-3 rounded-xl text-sm transition-all hover:shadow-gold self-start" style={{ background:'#C9A24A' }}>
          <PlusIcon size={16}/> New Event
        </Link>
      </motion.div>

      <motion.div initial={{ opacity:0, y:10 }} animate={{ opacity:1, y:0 }} transition={{ delay:.1 }}
        className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <SearchIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral" strokeWidth={1.5}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search events..."
            className="w-full pl-11 pr-4 py-3 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all bg-white"/>
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all','wedding','birthday','party','meeting'].map(f=>(
            <button key={f} onClick={()=>setFilter(f)}
              className={`px-4 py-3 rounded-xl text-sm font-medium capitalize transition-all duration-200 border
                ${filter===f?'text-graphite border-gold':'bg-white text-neutral border-neutral-200 hover:border-gold/40'}`}
              style={filter===f?{background:'#C9A24A'}:{}}>
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {eventsLoading ? (
        <div className="flex items-center justify-center py-20">
          <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:.8, ease:'linear' }}
            className="w-8 h-8 border-2 border-neutral-200 rounded-full" style={{ borderTopColor:'#C9A24A' }}/>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((ev,i)=>(
            <motion.div key={ev._id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
              transition={{ delay:i*.07, duration:.4 }}
              className="bg-white rounded-2xl border border-neutral-100 overflow-hidden hover:shadow-glass transition-all duration-300 group">
              <div className="h-1.5 w-full" style={{ background:`linear-gradient(90deg,${TYPE_COLORS[ev.type]},${TYPE_COLORS[ev.type]}80)` }}/>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex-1 min-w-0">
                    <span className={`inline-block text-xs px-2.5 py-0.5 rounded-full capitalize font-medium mb-2 ${TYPE_BG[ev.type]}`} style={{ color:TYPE_COLORS[ev.type] }}>{ev.type}</span>
                    <h3 className="font-serif text-lg text-graphite leading-snug group-hover:text-gold transition-colors truncate">{ev.title}</h3>
                  </div>
                  <button onClick={()=>handleDelete(ev._id)} disabled={deleting===ev._id}
                    className="p-2 text-neutral hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 flex-shrink-0">
                    <Trash2Icon size={15} strokeWidth={1.5}/>
                  </button>
                </div>
                <div className="space-y-2 mb-5">
                  {[
                    { icon:CalendarIcon, text:new Date(ev.date).toLocaleDateString() },
                    { icon:MapPinIcon, text:ev.location },
                    { icon:UsersIcon, text:`${ev.guestCount} guests` },
                    { icon:WalletIcon, text:`$${ev.budget.toLocaleString()}` },
                  ].map(({icon:Icon,text})=>(
                    <div key={text} className="flex items-center gap-2.5 text-neutral text-xs">
                      <Icon size={13} strokeWidth={1.5} className="flex-shrink-0"/>
                      <span className="truncate">{text}</span>
                    </div>
                  ))}
                </div>
                <Link to={`/events/${ev._id}`}
                  className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-neutral-200 text-xs font-semibold text-graphite hover:border-gold hover:text-gold hover:bg-gold/5 transition-all duration-200">
                  View Details
                </Link>
              </div>
            </motion.div>
          ))}
          {filtered.length===0&&!eventsLoading&&(
            <div className="col-span-full text-center py-24">
              <div className="w-16 h-16 rounded-2xl bg-gold/10 flex items-center justify-center mx-auto mb-4">
                <SearchIcon size={24} className="text-gold" strokeWidth={1.5}/>
              </div>
              <p className="font-serif text-xl text-graphite mb-2">No events found</p>
              <p className="text-neutral text-sm">Try adjusting your search or create a new event</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
