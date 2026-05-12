import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { ZapIcon, UsersIcon, WalletIcon, RocketIcon } from 'lucide-react';

const STEPS = [
  { keyTitle: 'step1Title', keyDesc: 'step1Desc', icon: ZapIcon },
  { keyTitle: 'step2Title', keyDesc: 'step2Desc', icon: UsersIcon },
  { keyTitle: 'step3Title', keyDesc: 'step3Desc', icon: WalletIcon },
  { keyTitle: 'step4Title', keyDesc: 'step4Desc', icon: RocketIcon },
];

export const HowItWorks: React.FC = () => {
  const { t } = useLanguage();
  return (
    <section id="how-it-works" className="py-16 bg-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: 'radial-gradient(circle, #111 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      <div className="max-w-7xl mx-auto px-6 md:px-10 relative z-10">
        <motion.div initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }}
          viewport={{ once:true }} transition={{ duration:0.6 }}
          className="text-center mb-14">
          <h2 className="font-serif text-4xl md:text-5xl text-graphite mb-3">{t('howTitle')}</h2>
          <p className="text-neutral text-lg max-w-xl mx-auto">{t('howSubtitle')}</p>
        </motion.div>
        <div className="relative">
          <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-px"
            style={{ background: 'linear-gradient(90deg,transparent,#C9A24A40,#C9A24A60,#C9A24A40,transparent)' }} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div key={i} initial={{ opacity:0, y:28 }} whileInView={{ opacity:1, y:0 }}
                  viewport={{ once:true }} transition={{ delay:i*0.14, duration:0.55 }}
                  className="relative flex flex-col items-center text-center rounded-3xl border border-gold/30 bg-gold/5 shadow-gold/30 px-6 py-7">
                  <div className="relative mb-5">
                    <motion.div
                      className="w-24 h-24 rounded-3xl bg-gold/12 border-2 border-gold/50 transition-all duration-300 flex items-center justify-center shadow-gold">
                      <Icon size={30} strokeWidth={1.3} className="text-gold" />
                    </motion.div>
                    <div className="absolute -top-3 -right-3 w-7 h-7 rounded-full bg-gold text-graphite text-xs font-bold flex items-center justify-center border-2 border-white shadow-sm">
                      {i+1}
                    </div>
                  </div>
                  <h3 className="font-serif text-xl text-graphite mb-2">{t(step.keyTitle)}</h3>
                  <p className="text-neutral text-sm leading-relaxed max-w-[200px]">{t(step.keyDesc)}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
