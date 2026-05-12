import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeftIcon, ChevronRightIcon, MapPinIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TYPE_COLORS: Record<string,string> = { wedding:'#C9A24A', birthday:'#a78bfa', party:'#f87171', meeting:'#10B981' };

export const CalendarPage: React.FC = () => {
  const { events } = useApp();
  const today = new Date();
  const [cur, setCur] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [sel, setSel] = useState<number|null>(null);

  const daysInMonth = new Date(cur.year, cur.month+1, 0).getDate();
  const firstDay    = new Date(cur.year, cur.month, 1).getDay();

  const getEvents = (day: number) => {
    return events.filter(e => {
      if (!e.date) return false;
      // Handle both ISO strings (2024-06-15T00:00:00Z) and date-only strings (2024-06-15)
      const d = new Date(e.date);
      return d.getFullYear() === cur.year &&
             d.getMonth()    === cur.month &&
             d.getDate()     === day;
    });
  };

  const prev = () => setCur(c => c.month===0 ? {year:c.year-1,month:11} : {...c,month:c.month-1});
  const next = () => setCur(c => c.month===11 ? {year:c.year+1,month:0} : {...c,month:c.month+1});

  const selEvents = sel ? getEvents(sel) : [];

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}>
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl text-graphite">Calendar</h1>
          <p className="text-neutral text-sm mt-1">Your events at a glance</p>
        </div>

        {/* ── single-column on mobile, 4-col on xl ── */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

          {/* ── Main calendar ── */}
          <div className="xl:col-span-3 bg-white rounded-2xl border border-neutral-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <button onClick={prev} className="p-2 rounded-xl border border-neutral-200 hover:border-gold transition-colors" style={{ color: 'inherit' }}>
                <ChevronLeftIcon size={18} strokeWidth={1.5} />
              </button>
              <h2 className="font-serif text-2xl text-graphite">{MONTHS[cur.month]} {cur.year}</h2>
              <button onClick={next} className="p-2 rounded-xl border border-neutral-200 hover:border-gold transition-colors">
                <ChevronRightIcon size={18} strokeWidth={1.5} />
              </button>
            </div>

            <div className="grid grid-cols-7 mb-2">
              {DAYS.map(d => (
                <div key={d} className="text-center text-xs font-semibold text-neutral py-2 tracking-widest uppercase">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({length:firstDay}).map((_,i) => <div key={`e${i}`} />)}
              {Array.from({length:daysInMonth}).map((_,i) => {
                const day = i+1;
                const dayEvents = getEvents(day);
                const isToday = day===today.getDate() && cur.month===today.getMonth() && cur.year===today.getFullYear();
                const isSel   = day===sel;
                return (
                  <motion.button key={day} whileHover={{ scale:1.05 }} whileTap={{ scale:0.97 }}
                    onClick={() => setSel(day===sel ? null : day)}
                    className={`relative min-h-[56px] p-2 rounded-xl text-left transition-all duration-150 border
                      ${isSel   ? 'border-gold bg-gold/10'
                      : isToday ? 'border-graphite/20 bg-graphite/5'
                      : 'border-transparent hover:bg-neutral-lightest'}`}>
                    <span className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1
                      ${isToday ? 'bg-graphite text-white' : isSel ? 'text-gold' : 'text-graphite'}`}>
                      {day}
                    </span>
                    <div className="flex flex-wrap gap-0.5">
                      {dayEvents.slice(0,3).map(ev => (
                        <div key={ev.id} className="w-2 h-2 rounded-full"
                          style={{ background: TYPE_COLORS[ev.type]||'#C9A24A' }} />
                      ))}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* ── Sidebar: upcoming events only (no Event Types card) ── */}
          <div>
            <div className="bg-white rounded-2xl border border-neutral-100 p-5">
              <h3 className="font-serif text-lg text-graphite mb-4">
                {sel ? `${MONTHS[cur.month]} ${sel}` : 'Upcoming Events'}
              </h3>
              <div className="space-y-3">
                {(sel ? selEvents : events.slice(0,6)).map(ev => (
                  <Link key={ev.id} to={`/events/${ev.id}`}
                    className="flex gap-3 p-3 rounded-xl hover:bg-neutral-lightest transition-colors group">
                    <div className="w-1 rounded-full flex-shrink-0 self-stretch"
                      style={{ background: TYPE_COLORS[ev.type]||'#C9A24A' }} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-graphite group-hover:text-gold transition-colors truncate">{ev.title}</p>
                      <div className="flex items-center gap-1 text-xs text-neutral mt-0.5">
                        <MapPinIcon size={10} /> {ev.location}
                      </div>
                      <p className="text-xs text-neutral mt-0.5">{ev.date}</p>
                    </div>
                  </Link>
                ))}
                {sel && selEvents.length === 0 && (
                  <p className="text-sm text-neutral text-center py-6">No events on this day</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
