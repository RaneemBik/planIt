import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { MapPinIcon, HeartIcon, ChevronDownIcon, CheckIcon, XIcon } from 'lucide-react';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Peony = ({ className = '', style = {} }: { className?: string; style?: React.CSSProperties }) => (
  <svg viewBox="0 0 120 120" className={className} style={style} xmlns="http://www.w3.org/2000/svg">
    {[0,45,90,135,180,225,270,315].map((deg, i) => (
      <ellipse key={i} cx="60" cy="28" rx="11" ry="22"
        fill={i % 2 === 0 ? '#1a2744' : '#243260'}
        opacity="0.85"
        transform={`rotate(${deg} 60 60)`}/>
    ))}
    {[22,67,112,157,202,247,292,337].map((deg, i) => (
      <ellipse key={i} cx="60" cy="34" rx="9" ry="16"
        fill={i % 2 === 0 ? '#1a2744' : '#2a3d6e'}
        opacity="0.9"
        transform={`rotate(${deg} 60 60)`}/>
    ))}
    {[0,60,120,180,240,300].map((deg, i) => (
      <ellipse key={i} cx="60" cy="42" rx="7" ry="11"
        fill="#1a2744"
        opacity="0.95"
        transform={`rotate(${deg} 60 60)`}/>
    ))}
    <circle cx="60" cy="60" r="9" fill="#f5f0e8" opacity="0.9"/>
    {[0,60,120,180,240,300].map((deg, i) => (
      <circle key={i} cx="60" cy="52" r="2.5"
        fill="#d4b896"
        transform={`rotate(${deg} 60 60)`}/>
    ))}
    <circle cx="60" cy="60" r="5" fill="#e8dcc8"/>
  </svg>
);

const FaqItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b last:border-0" style={{ borderColor: 'rgba(26,39,68,0.12)' }}>
      <button onClick={() => setOpen(p => !p)}
        className="w-full flex items-center justify-between py-4 text-left gap-4 group">
        <span className="font-medium text-sm sm:text-base" style={{ color: '#1a2744', fontFamily: "'Cormorant Garamond', serif" }}>{q}</span>
        <motion.div animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.25 }}
          className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full border"
          style={{ borderColor: 'rgba(26,39,68,0.3)' }}>
          <span style={{ color: '#1a2744', fontSize: 14 }}>+</span>
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <p className="text-sm pb-4 leading-relaxed" style={{ color: '#1a274470', fontFamily: "'DM Sans', sans-serif" }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const RsvpPage: React.FC = () => {
  const { guestId } = useParams<{ guestId: string }>();
  const [data,       setData]       = useState<any>(null);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done,       setDone]       = useState(false);
  const [chosen,     setChosen]     = useState('');
  const [error,      setError]      = useState('');
  const [countdown,  setCountdown]  = useState({ d: 0, h: 0, m: 0, s: 0 });

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroOpacity  = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale    = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const heroTextY    = useTransform(scrollYProgress, [0, 1], [0, 80]);

  useEffect(() => {
    fetch(`${BASE}/rsvp/${guestId}`)
      .then(r => r.json())
      .then(r => {
        if (r.success) {
          setData(r.data);
          // If already responded, show confirmation directly
          if (r.data?.guest?.status && r.data.guest.status !== 'pending') {
            setChosen(r.data.guest.status);
            setDone(true);
          }
        } else setError(r.message);
      })
      .catch(() => setError('Failed to load invitation'))
      .finally(() => setLoading(false));
  }, [guestId]);

  useEffect(() => {
    if (!data?.event?.date) return;
    const eventDate = new Date(data.event.date);
    const tick = () => {
      const now   = new Date();
      const diff  = eventDate.getTime() - now.getTime();
      if (diff <= 0) { setCountdown({ d: 0, h: 0, m: 0, s: 0 }); return; }
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data]);

  // Submit RSVP - updates UI immediately without reload
  const respond = async (status: string) => {
    setSubmitting(true);
    try {
      const res  = await fetch(`${BASE}/rsvp/${guestId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (json.success) {
        // Merge QR code from response if accepted
        if (json.data?.qrCode) {
          setData((prev: any) => ({ ...prev, qrCode: json.data.qrCode, guest: { ...prev?.guest, status } }));
        } else {
          setData((prev: any) => ({ ...prev, guest: { ...prev?.guest, status } }));
        }
        setChosen(status);
        setDone(true);
      } else setError(json.message);
    } catch { setError('Failed to submit. Please try again.'); }
    finally { setSubmitting(false); }
  };

  const formatTitle = (event: any) => {
    if (!event) return '';
    if (event.type === 'wedding') {
      const match = event.title.match(/(.+?)(?:\s*&\s*|\s+and\s+)(.+)/i);
      if (match) return { name1: match[1].trim(), name2: match[2].trim(), isWedding: true };
    }
    if (event.type === 'birthday') {
      return { name1: event.title.replace(/['']s?\s*(birthday|bday).*/i, '').trim(), isWedding: false };
    }
    return { name1: event.title, isWedding: false };
  };

  const getDay   = (d: Date) => d.getDate();
  const getMonth = (d: Date) => d.toLocaleString('en-US', { month: 'long' });
  const getYear  = (d: Date) => d.getFullYear();

  const faqs = [
    { q: 'Are children welcome?',          a: 'Yes! Children are warmly welcome. Please include them in your headcount when confirming attendance.' },
    { q: 'Is there parking available?',    a: 'Yes, complimentary parking is available on-site. Kindly follow the signage upon arrival.' },
    { q: 'What is the dress code?',        a: 'Smart formal or traditional attire. We kindly ask guests to avoid wearing white.' },
    { q: 'Will there be a seating plan?',  a: 'Yes, a seating plan will be displayed at the venue entrance. Our team will be happy to assist.' },
    { q: 'Can I bring a plus one?',        a: 'This invitation is addressed personally to you. If you wish to bring a guest, kindly contact us in advance.' },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f8f4ed' }}>
      <motion.div className="flex flex-col items-center gap-4">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}>
          <Peony style={{ width: 64, height: 64 }}/>
        </motion.div>
        <p className="font-serif text-lg" style={{ color: '#1a2744' }}>Loading your invitation…</p>
      </motion.div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center p-8" style={{ background: '#f8f4ed' }}>
      <div className="text-center">
        <Peony style={{ width: 80, height: 80, margin: '0 auto 24px' }}/>
        <h2 className="font-serif text-2xl mb-2" style={{ color: '#1a2744' }}>Invitation Not Found</h2>
        <p className="text-sm" style={{ color: '#1a274470' }}>{error}</p>
      </div>
    </div>
  );

  const titleData = formatTitle(data?.event);
  const eventDate = data?.event?.date ? new Date(data.event.date) : null;

  // ── Confirmation screen (shows after responding OR when reopening with status) ──
  if (done) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: '#f8f4ed' }}>
      <Peony className="fixed top-0 left-0 opacity-30" style={{ width: 160, transform: 'translate(-30%, -30%)' }}/>
      <Peony className="fixed bottom-0 right-0 opacity-30" style={{ width: 160, transform: 'translate(30%, 30%) rotate(180deg)' }}/>

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="text-center max-w-sm relative z-10 w-full">
        {chosen === 'accepted' ? (
          <>
            <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }}
              transition={{ duration: 0.8, times: [0, 0.6, 1] }}
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border-2"
              style={{ background: 'rgba(26,39,68,0.08)', borderColor: 'rgba(26,39,68,0.2)' }}>
              <HeartIcon size={36} style={{ color: '#1a2744' }} fill="#1a2744"/>
            </motion.div>
            <h2 className="font-serif text-4xl mb-3" style={{ color: '#1a2744', letterSpacing: '0.05em' }}>
              We'll see you there
            </h2>
            <p className="text-base leading-relaxed mb-8" style={{ color: '#1a274470', fontFamily: "'DM Sans', sans-serif" }}>
              Dear <strong style={{ color: '#1a2744' }}>{data?.guest?.name}</strong>, your attendance has been confirmed.<br/>
              We look forward to celebrating with you.
            </p>

            {/* QR Code for check-in */}
            {data?.qrCode && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                className="rounded-3xl p-6 mb-6 border-2" style={{ background: 'white', borderColor: 'rgba(26,39,68,0.12)' }}>
                <p className="text-xs uppercase tracking-[0.2em] mb-4" style={{ color: '#1a274460', fontFamily: "'DM Sans', sans-serif" }}>
                  Your Personal Check-In Code
                </p>
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-2xl border-2" style={{ borderColor: 'rgba(26,39,68,0.12)', background: '#fff' }}>
                    <img src={data.qrCode} alt="Check-in QR Code" style={{ width: 176, height: 176, display: 'block' }}/>
                  </div>
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: '#1a2744', fontFamily: "'Cormorant Garamond', serif", fontSize: '1.1rem' }}>
                  {data?.event?.title}
                </p>
                <p className="text-xs mb-1" style={{ color: '#1a274460', fontFamily: "'DM Sans', sans-serif" }}>
                  {data?.event?.date ? new Date(data.event.date).toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' }) : ''}
                </p>
                {data?.tableInfo && (
                  <div className="rounded-xl p-3 mb-3 mt-2" style={{ background: 'rgba(26,39,68,0.06)', border: '1px solid rgba(26,39,68,0.15)' }}>
                    <p className="text-xs font-semibold" style={{ color: '#1a2744' }}>
                      🪑 {data.tableInfo.tableName} · Seat {data.tableInfo.seatNumber}
                    </p>
                    {data.tableInfo.tablemates?.length > 0 && (
                      <p className="text-xs mt-1" style={{ color: '#1a274470' }}>
                        With: {data.tableInfo.tablemates.join(', ')}
                      </p>
                    )}
                  </div>
                )}
                <div className="rounded-xl p-3 mb-4" style={{ background: 'rgba(26,39,68,0.04)', borderLeft: '3px solid rgba(26,39,68,0.2)' }}>
                  <p className="text-xs leading-relaxed" style={{ color: '#1a274470', fontFamily: "'DM Sans', sans-serif" }}>
                    Present this QR code at the entrance on event day. Staff will scan it to check you in and guide you to your seat.
                  </p>
                </div>
                <a
                  href={data.qrCode}
                  download={`invitation-${data?.guest?.name?.replace(/\s+/g,'-')}.png`}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl border-2 text-xs font-semibold uppercase tracking-widest transition-all"
                  style={{ borderColor: 'rgba(26,39,68,0.2)', color: '#1a2744', fontFamily: "'DM Sans', sans-serif" }}
                >
                  Save QR Code
                </a>
              </motion.div>
            )}

            {/* Google Map */}
            {data?.event?.location && (
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
                className="rounded-3xl overflow-hidden border-2 mb-6" style={{ borderColor: 'rgba(26,39,68,0.12)' }}>
                <div className="px-5 py-3 border-b" style={{ borderColor: 'rgba(26,39,68,0.1)', background: 'white' }}>
                  <div className="flex items-center gap-2">
                    <MapPinIcon size={14} style={{ color: '#1a2744' }}/>
                    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#1a2744' }}>Venue Location</p>
                  </div>
                  <p className="text-xs mt-1" style={{ color: '#1a274465' }}>{data.event.location}</p>
                </div>
                <div style={{ height: 220 }}>
                  <iframe
                    title="Venue Map"
                    width="100%" height="100%"
                    style={{ border: 0, display: 'block' }}
                    loading="lazy"
                    allowFullScreen
                    referrerPolicy="no-referrer-when-downgrade"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(data.event.location)}&output=embed`}
                  />
                </div>
                <div className="px-5 py-3" style={{ background: 'white' }}>
                  <a
                    href={`https://maps.google.com/maps?q=${encodeURIComponent(data.event.location)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 text-xs font-semibold uppercase tracking-widest transition-all"
                    style={{ borderColor: 'rgba(26,39,68,0.2)', color: '#1a2744' }}
                  >
                    <MapPinIcon size={12}/> Open in Google Maps
                  </a>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border-2"
              style={{ background: 'rgba(26,39,68,0.05)', borderColor: 'rgba(26,39,68,0.15)' }}>
              <XIcon size={32} style={{ color: '#1a2744' }}/>
            </div>
            <h2 className="font-serif text-4xl mb-3" style={{ color: '#1a2744' }}>Thank You</h2>
            <p className="text-base leading-relaxed" style={{ color: '#1a274470', fontFamily: "'DM Sans', sans-serif" }}>
              Dear <strong style={{ color: '#1a2744' }}>{data?.guest?.name}</strong>, we're sorry you won't be able to make it.<br/>
              You will be missed.
            </p>
          </>
        )}

        <div className="mt-8 pt-6 border-t" style={{ borderColor: 'rgba(26,39,68,0.12)' }}>
          <p className="text-xs uppercase tracking-[0.2em]" style={{ color: '#1a274450' }}>Powered by PlanIt</p>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div style={{ background: '#f8f4ed', fontFamily: "'DM Sans', sans-serif", color: '#1a2744' }}>
      {/* HERO SECTION */}
      <section ref={heroRef} className="relative h-screen overflow-hidden">
        <motion.div className="absolute inset-0" style={{ scale: heroScale }}>
          <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
            <source src="https://videos.pexels.com/video-files/3327126/3327126-uhd_2560_1440_30fps.mp4" type="video/mp4"/>
          </video>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(248,244,237,0.25) 0%, rgba(248,244,237,0.55) 60%, rgba(248,244,237,1) 100%)' }}/>
        </motion.div>

        <div className="absolute top-0 left-0 pointer-events-none z-10">
          <Peony style={{ width: 220, opacity: 0.5, transform: 'translate(-40%, -30%)' }}/>
        </div>
        <div className="absolute top-0 right-0 pointer-events-none z-10">
          <Peony style={{ width: 200, opacity: 0.5, transform: 'translate(35%, -25%) scaleX(-1)' }}/>
        </div>

        <motion.div style={{ y: heroTextY, opacity: heroOpacity }}
          className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 z-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.9 }}
            className="text-xs uppercase tracking-[0.35em] mb-6"
            style={{ color: '#1a274480', fontFamily: "'DM Sans', sans-serif" }}>
            {titleData?.isWedding ? 'Together Forever' : `${data?.event?.type || 'Event'} Invitation`}
          </motion.p>

          {titleData?.isWedding ? (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }}>
              <h1 style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif", fontSize: 'clamp(3rem, 10vw, 7rem)', color: '#1a2744', lineHeight: 1.05, letterSpacing: '0.02em', fontWeight: 300 }}>
                {titleData.name1}
              </h1>
              <div className="flex items-center justify-center gap-5 my-3">
                <div className="h-px w-16 sm:w-24" style={{ background: 'rgba(26,39,68,0.2)' }}/>
                <HeartIcon size={20} style={{ color: '#1a2744' }} fill="#1a2744"/>
                <div className="h-px w-16 sm:w-24" style={{ background: 'rgba(26,39,68,0.2)' }}/>
              </div>
              <h1 style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif", fontSize: 'clamp(3rem, 10vw, 7rem)', color: '#1a2744', lineHeight: 1.05, letterSpacing: '0.02em', fontWeight: 300 }}>
                {titleData.name2}
              </h1>
            </motion.div>
          ) : (
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 1 }}
              style={{ fontFamily: "'Cormorant Garamond', 'Playfair Display', serif", fontSize: 'clamp(2.5rem, 8vw, 6rem)', color: '#1a2744', lineHeight: 1.1, letterSpacing: '0.02em', fontWeight: 300 }}>
              {titleData?.name1}
            </motion.h1>
          )}

          {eventDate && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.8 }}
              className="mt-6 flex flex-col items-center gap-1">
              <p style={{ fontFamily: "'DM Sans', sans-serif", color: '#1a274480', fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                {getMonth(eventDate)} {getYear(eventDate)}
              </p>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a2744', fontSize: 'clamp(1.1rem, 3vw, 1.4rem)', letterSpacing: '0.1em' }}>
                {eventDate.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </motion.div>
          )}

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
            className="mt-3 flex items-center gap-2">
            <MapPinIcon size={13} style={{ color: '#1a274460' }}/>
            <p style={{ color: '#1a274465', fontSize: 13, letterSpacing: '0.08em' }}>{data?.event?.location}</p>
          </motion.div>
        </motion.div>

        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2">
          <p style={{ color: '#1a274450', fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase' }}>Scroll</p>
          <ChevronDownIcon size={18} style={{ color: '#1a274450' }}/>
        </motion.div>
      </section>

      {/* MONTH + DAY */}
      {eventDate && (
        <section className="py-20 px-6 text-center relative overflow-hidden" style={{ background: '#f8f4ed' }}>
          <Peony className="absolute -left-8 top-1/2 -translate-y-1/2 opacity-20" style={{ width: 160 }}/>
          <Peony className="absolute -right-8 top-1/2 -translate-y-1/2 opacity-20 scale-x-[-1]" style={{ width: 160 }}/>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <p className="text-sm uppercase tracking-[0.3em] mb-2" style={{ color: '#1a274460', fontFamily: "'DM Sans', sans-serif" }}>
              {getMonth(eventDate)}
            </p>
            <div className="relative inline-flex flex-col items-center">
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(5rem, 20vw, 10rem)', color: '#1a2744', lineHeight: 1, fontWeight: 300 }}>
                {getDay(eventDate)}
              </p>
              <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}>
                <HeartIcon size={32} fill="#1a2744" style={{ color: '#1a2744' }}/>
              </motion.div>
            </div>
            <p className="mt-4 text-sm uppercase tracking-[0.25em]" style={{ color: '#1a274465', fontFamily: "'DM Sans', sans-serif" }}>
              {getYear(eventDate)}
            </p>
          </motion.div>
        </section>
      )}

      {/* COUNTDOWN */}
      <section className="py-16 px-6" style={{ background: '#1a2744' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-10">
          <p className="text-xs uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(248,244,237,0.5)', fontFamily: "'DM Sans', sans-serif" }}>
            Counting down to the big day
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: '#f8f4ed', fontSize: 'clamp(1.5rem, 4vw, 2.2rem)', fontWeight: 300 }}>
            {data?.event?.title}
          </h2>
        </motion.div>

        <div className="flex justify-center gap-4 sm:gap-8 max-w-lg mx-auto">
          {[{ v: countdown.d, l: 'Days' }, { v: countdown.h, l: 'Hours' }, { v: countdown.m, l: 'Minutes' }, { v: countdown.s, l: 'Seconds' }].map(({ v, l }) => (
            <div key={l} className="flex flex-col items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center border"
                style={{ background: 'rgba(248,244,237,0.06)', borderColor: 'rgba(248,244,237,0.15)' }}>
                <AnimatePresence mode="wait">
                  <motion.span key={v}
                    initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 16, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 'clamp(1.6rem, 4vw, 2.2rem)', color: '#f8f4ed', display: 'block' }}>
                    {String(v).padStart(2, '0')}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-xs mt-2 uppercase tracking-widest" style={{ color: 'rgba(248,244,237,0.4)', fontFamily: "'DM Sans', sans-serif" }}>{l}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-6 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.3em] mb-3" style={{ color: '#1a274460', fontFamily: "'DM Sans', sans-serif" }}>Good to Know</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a2744', fontSize: 'clamp(1.8rem, 5vw, 2.5rem)', fontWeight: 300 }}>
            Frequently Asked Questions
          </h2>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          className="rounded-3xl p-6 sm:p-8 border" style={{ background: 'rgba(26,39,68,0.04)', borderColor: 'rgba(26,39,68,0.1)' }}>
          {faqs.map((faq, i) => <FaqItem key={i} q={faq.q} a={faq.a}/>)}
        </motion.div>
      </section>

      {/* RSVP SECTION */}
      <section className="py-20 px-6 relative overflow-hidden" style={{ background: '#f0ebe0' }}>
        <Peony className="absolute top-0 left-0 opacity-20" style={{ width: 180, transform: 'translate(-20%, -20%)' }}/>
        <Peony className="absolute bottom-0 right-0 opacity-20" style={{ width: 180, transform: 'translate(20%, 20%) rotate(180deg) scaleX(-1)' }}/>

        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="max-w-lg mx-auto text-center relative z-10">
          <p className="text-xs uppercase tracking-[0.3em] mb-3" style={{ color: '#1a274460', fontFamily: "'DM Sans', sans-serif" }}>
            Kindly reply by {eventDate ? eventDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}
          </p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a2744', fontSize: 'clamp(2rem, 6vw, 3rem)', fontWeight: 300, marginBottom: 8 }}>
            Will you join us?
          </h2>
          <p className="text-sm mb-8" style={{ color: '#1a274465', fontFamily: "'DM Sans', sans-serif" }}>
            Dear <span style={{ color: '#1a2744', fontStyle: 'italic', fontFamily: "'Cormorant Garamond', serif", fontSize: '1.1em' }}>{data?.guest?.name}</span>,
            <br/>we warmly invite you to celebrate with us.
          </p>

          {data?.guest?.status !== 'pending' && (
            <div className="mb-5 py-3 px-5 rounded-full inline-block border text-sm"
              style={{ borderColor: 'rgba(26,39,68,0.2)', color: '#1a274480', fontFamily: "'DM Sans', sans-serif" }}>
              Your current response: <strong style={{ color: '#1a2744', textTransform: 'capitalize' }}>{data?.guest?.status}</strong>
            </div>
          )}

          <div className="space-y-4">
            <motion.button onClick={() => respond('accepted')} disabled={submitting} whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }}
              className="w-full py-5 rounded-2xl font-medium text-sm tracking-widest uppercase transition-all disabled:opacity-50 flex items-center justify-center gap-3 border-2"
              style={{ background: '#1a2744', color: '#f8f4ed', borderColor: '#1a2744', fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.2em' }}>
              {submitting ? (
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                  className="w-4 h-4 border-2 rounded-full" style={{ borderColor: 'rgba(248,244,237,0.3)', borderTopColor: '#f8f4ed' }}/>
              ) : (
                <><CheckIcon size={16}/> Joyfully Accept</>
              )}
            </motion.button>

            <motion.button onClick={() => respond('rejected')} disabled={submitting} whileTap={{ scale: 0.97 }} whileHover={{ scale: 1.02 }}
              className="w-full py-5 rounded-2xl font-medium text-sm tracking-widest uppercase transition-all disabled:opacity-50 flex items-center justify-center gap-3 border-2"
              style={{ background: 'transparent', color: '#1a2744', borderColor: 'rgba(26,39,68,0.3)', fontFamily: "'DM Sans', sans-serif", letterSpacing: '0.2em' }}>
              <XIcon size={16}/> Decline with Regrets
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* MAP SECTION - always visible */}
      <section className="relative">
        <div className="py-14 px-6 text-center" style={{ background: '#1a2744' }}>
          <p className="text-xs uppercase tracking-[0.3em] mb-2" style={{ color: 'rgba(248,244,237,0.4)', fontFamily: "'DM Sans', sans-serif" }}>Find Us</p>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", color: '#f8f4ed', fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 300, marginBottom: 4 }}>
            {data?.event?.location || 'Venue to be revealed'}
          </h2>
          <p className="text-sm" style={{ color: 'rgba(248,244,237,0.5)', fontFamily: "'DM Sans', sans-serif" }}>
            We look forward to welcoming you
          </p>
        </div>
        {data?.event?.location ? (
          <div className="w-full" style={{ height: 380 }}>
            <iframe
              title="Event Location"
              width="100%" height="100%"
              style={{ border: 0, display: 'block', filter: 'grayscale(20%) contrast(1.1)' }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(data.event.location)}&output=embed`}
            />
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-center py-20 px-8 text-center"
            style={{ background: '#f0ebe0', minHeight: 260 }}>
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center border-2"
                style={{ background: 'rgba(26,39,68,0.06)', borderColor: 'rgba(26,39,68,0.15)' }}>
                <MapPinIcon size={28} style={{ color: '#1a2744', opacity: 0.5 }} />
              </div>
              <div>
                <p className="font-serif text-2xl mb-2" style={{ color: '#1a2744' }}>See you there!</p>
                <p className="text-sm" style={{ color: '#1a274465', fontFamily: "'DM Sans', sans-serif" }}>
                  Venue details will be shared closer to the event date.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="py-10 px-6 text-center" style={{ background: '#f8f4ed' }}>
        <Peony style={{ width: 48, margin: '0 auto 12px', opacity: 0.5 }}/>
        <p style={{ fontFamily: "'Cormorant Garamond', serif", color: '#1a2744', fontSize: '1.1rem', marginBottom: 6 }}>
          {data?.event?.title}
        </p>
        <p style={{ color: '#1a274445', fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: "'DM Sans', sans-serif" }}>
          Created with PlanIt
        </p>
      </footer>
    </div>
  );
};
