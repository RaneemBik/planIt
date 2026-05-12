import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { SparklesIcon, WalletIcon, CheckSquareIcon, AlertTriangleIcon, ArrowRightIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const CARDS = [
  { keyTitle:'aiCard1Title', keyDesc:'aiCard1Desc', icon:WalletIcon, num:'01', detail:'Breaks down your budget into Food, Venue, Decoration, Music & Misc — optimized per event type.' },
  { keyTitle:'aiCard2Title', keyDesc:'aiCard2Desc', icon:CheckSquareIcon, num:'02', detail:'Generates event-specific task lists with smart ordering — from booking to day-of execution.' },
  { keyTitle:'aiCard3Title', keyDesc:'aiCard3Desc', icon:AlertTriangleIcon, num:'03', detail:'Flags budget gaps, low per-guest spend, missing RSVPs, and incomplete planning steps.' },
];

const FloatingOrb = ({ className, delay=0 }:{ className:string; delay?:number }) => (
  <motion.div className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
    animate={{ y:[0,-20,0], scale:[1,1.08,1] }}
    transition={{ duration:8+delay, repeat:Infinity, ease:'easeInOut', delay }} />
);

export const AIFeatures: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="ai-features" className="py-16 bg-white relative overflow-hidden">
      <FloatingOrb className="w-64 h-64 bg-emerald/5 bottom-0 left-0" delay={3} />
      <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }}
          className="text-center mb-14">
          <h2 className="font-serif text-4xl md:text-5xl text-graphite mb-3">{t('howTitle')}</h2>
          <p className="text-neutral text-lg max-w-xl mx-auto">{t('howSubtitle')}</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.div key={card.num} initial={{ opacity:0, y:28 }} whileInView={{ opacity:1, y:0 }}
                viewport={{ once:true }} transition={{ delay:i*0.14, duration:0.55 }}
                className="group bg-gold/5 border border-gold/30 rounded-3xl p-7 transition-all duration-300 shadow-gold/30">
                <div className="w-12 h-12 rounded-2xl bg-gold/20 border border-gold/35 flex items-center justify-center mb-5 transition-colors">
                  <Icon size={22} strokeWidth={1.5} className="text-gold" />
                </div>
                <div className="text-xs text-gold/60 tracking-[0.2em] uppercase font-semibold mb-2">{card.num}</div>
                <h3 className="font-serif text-xl text-graphite mb-2">{t(card.keyTitle)}</h3>
                <p className="text-neutral text-sm leading-relaxed mb-3">{t(card.keyDesc)}</p>
                <p className="text-graphite/50 text-xs leading-relaxed border-t border-gold/15 pt-3">{card.detail}</p>
              </motion.div>
            );
          })}
        </div>
        <motion.div initial={{ opacity:0, y:16 }} whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }} transition={{ delay:0.35, duration:0.55 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/register"
            className="group flex items-center gap-2.5 font-semibold px-8 py-4 rounded-full transition-all duration-300 text-sm tracking-wide hover:shadow-gold border border-gold text-gold"
            style={{ background:'linear-gradient(180deg, rgba(201,162,74,0.22), rgba(201,162,74,0.08))' }}>
            Get Started
            <ArrowRightIcon size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/login"
            className="text-graphite/70 hover:text-graphite text-sm tracking-wide border border-graphite/15 hover:border-graphite/40 px-8 py-4 rounded-full transition-all duration-300">
            Sign In
          </Link>
        </motion.div>
      </div>
    </section>
  );
};
