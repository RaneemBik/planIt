import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../contexts/LanguageContext';
import { Link } from 'react-router-dom';
import { HeartIcon, MessageCircleIcon, LinkIcon } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  const links = {
    Product: ['Dashboard', 'Events', 'Calendar', 'AI Assistant'],
    Company:  ['About', 'Blog', 'Careers', 'Press'],
    Legal:    ['Privacy Policy', 'Terms of Service', 'Cookie Policy'],
  };

  return (
    <footer id="contact" className="bg-graphite relative overflow-hidden">
      {/* Gold top line */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

      {/* Decorative orbs */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gold/4 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald/4 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-20 pb-10 relative z-10">
        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-gold font-serif text-2xl tracking-[0.3em] uppercase mb-4 block">PlanIt</span>
              <p className="text-neutral-light text-sm leading-relaxed max-w-xs mb-6">
                {t('footerTagline')}
              </p>
              {/* Social links */}
              <div className="flex gap-3">
                {[HeartIcon, MessageCircleIcon, LinkIcon].map((Icon, i) => (
                  <a key={i} href="#"
                    className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 hover:border-gold/40 hover:bg-gold/10 flex items-center justify-center transition-all duration-200 group">
                    <Icon size={15} strokeWidth={1.5} className="text-neutral-light group-hover:text-gold transition-colors" />
                  </a>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Links */}
          {Object.entries(links).map(([title, items], gi) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: gi * 0.1 }}
            >
              <p className="text-xs text-neutral tracking-[0.2em] uppercase font-semibold mb-5">{title}</p>
              <ul className="space-y-3">
                {items.map(item => (
                  <li key={item}>
                    <a href="#" className="text-neutral-light text-sm hover:text-gold transition-colors duration-200">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-white/8">
          <p className="text-neutral text-xs">
            © {new Date().getFullYear()} PlanIt. {t('rights')}
          </p>
          <div className="flex gap-6">
            {['Privacy', 'Terms', 'Cookies'].map(l => (
              <a key={l} href="#" className="text-neutral text-xs hover:text-gold transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
