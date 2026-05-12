import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

const ITEMS = [
  { label:'Wedding',     color:'#C9A24A', bg:'from-amber-900/60 to-amber-700/30',   img:'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', guests:120, budget:'$15,000' },
  { label:'Birthday',    color:'#a78bfa', bg:'from-purple-900/60 to-purple-700/30', img:'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=600&q=80', guests:40,  budget:'$2,500' },
  { label:'Conference',  color:'#10B981', bg:'from-emerald-900/60 to-emerald-700/30',img:'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=80', guests:80,  budget:'$8,000' },
  { label:'Garden Party',color:'#f87171', bg:'from-rose-900/60 to-rose-700/30',     img:'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=600&q=80', guests:60,  budget:'$3,000' },
  { label:'Gala Dinner', color:'#C9A24A', bg:'from-amber-900/60 to-amber-700/30',   img:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=600&q=80', guests:200, budget:'$30,000' },
  { label:'Rooftop',     color:'#f87171', bg:'from-rose-900/60 to-rose-700/30',     img:'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&q=80', guests:150, budget:'$12,000' },
];

export const Gallery: React.FC = () => {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(ITEMS.length / perPage));
  const pagedItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return ITEMS.slice(start, start + perPage);
  }, [page]);

  return (
    <section id="gallery" className="py-16 bg-neutral-lightest">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }}
          className="text-center mb-14">
          <h2 className="font-serif text-4xl md:text-5xl text-graphite mb-3">{t('galleryTitle')}</h2>
          <p className="text-neutral text-lg max-w-xl mx-auto">{t('gallerySubtitle')}</p>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {pagedItems.map((item, i) => (
            <motion.div key={i}
              initial={{ opacity:0, y:22 }} whileInView={{ opacity:1, y:0 }}
              viewport={{ once:true }} transition={{ delay:i*0.09, duration:0.55 }}
              className="relative overflow-hidden rounded-3xl cursor-pointer"
              style={{ height: i===0 ? undefined : '240px', minHeight: i===0 ? '380px' : undefined }}>
              <motion.img src={item.img} alt={item.label}
                className="absolute inset-0 w-full h-full object-cover"
                animate={{ scale: 1.07 }}
                transition={{ duration:0.45, ease:'easeOut' }} />
              <div className={`absolute inset-0 bg-gradient-to-t ${item.bg} opacity-90 transition-opacity duration-300`} />
              <div className="absolute inset-0 p-5 flex flex-col justify-between">
                <span className="inline-block text-xs px-3 py-1 rounded-full border font-medium capitalize self-start"
                  style={{ borderColor:item.color+'50', color:item.color, background:item.color+'20' }}>
                  {item.label}
                </span>
                <motion.div animate={{ y: 0, opacity: 1 }} transition={{ duration:0.28 }}>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-white/50 text-xs mb-0.5">{item.guests} guests</p>
                      <p className="text-white font-serif text-2xl">{item.budget}</p>
                    </div>
                    <div className="w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm"
                      style={{ background:'rgba(201,162,74,0.25)', border:'1px solid rgba(201,162,74,0.5)' }}>
                      <ArrowRightIcon size={14} style={{ color:'#C9A24A' }} />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-3 mt-10">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="w-9 h-9 rounded-full border border-gold/40 text-gold flex items-center justify-center hover:bg-gold/10 transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeftIcon size={16} />
          </button>
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 rounded-full text-sm font-semibold border transition-colors ${page === i + 1 ? 'border-gold text-graphite' : 'border-neutral-200 text-neutral'}`}
                style={page === i + 1 ? { background:'#C9A24A' } : { background:'#ffffff' }}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="w-9 h-9 rounded-full border border-gold/40 text-gold flex items-center justify-center hover:bg-gold/10 transition-colors"
            aria-label="Next page"
          >
            <ChevronRightIcon size={16} />
          </button>
        </div>
      </div>
    </section>
  );
};
