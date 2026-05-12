import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { GlobeIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { BurgerMenu } from './BurgerMenu';
import { Link } from 'react-router-dom';



export const Navbar: React.FC = () => {
  const { language, toggleLanguage } = useLanguage();
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const [hidden,    setHidden]    = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      const isDown  = current > lastScrollY.current + 6;
      const isUp    = current < lastScrollY.current - 6;
      setScrolled(current > 30);
      if (isDown && current > 80) setHidden(true);
      if (isUp) setHidden(false);
      lastScrollY.current = current;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);


  return (
    <>
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: hidden ? -80 : 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${
          scrolled ? 'bg-black/70 backdrop-blur-xl border-b border-white/10' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-[72px] flex items-center">
          {/* Left — burger */}
          <div className="flex-1 flex items-center">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="group flex items-center gap-3 text-white/70 hover:text-white transition-colors duration-200 p-1"
            >
              <div className="flex flex-col gap-[5px]">
                <motion.span className="block h-[1.5px] bg-current rounded-full" style={{ width: 22 }} whileHover={{ scaleX: 1.2 }}/>
                <motion.span className="block h-[1.5px] bg-current rounded-full" style={{ width: 16 }} whileHover={{ scaleX: 1.4 }}/>
                <motion.span className="block h-[1.5px] bg-current rounded-full" style={{ width: 22 }} whileHover={{ scaleX: 1.2 }}/>
              </div>
              <span className="text-xs tracking-[0.2em] uppercase hidden sm:block">Menu</span>
            </button>
          </div>

          {/* Center — logo */}
          <Link to="/" className="flex-1 flex justify-center">
            <span className="text-gold font-serif text-xl tracking-[0.3em] uppercase transition-colors duration-300">
              PlanIt
            </span>
          </Link>

          {/* Right — language */}
          <div className="flex-1 flex items-center justify-end gap-4">

            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 text-white/60 hover:text-white transition-colors duration-200 group"
            >
              <GlobeIcon size={15} strokeWidth={1.5} className="group-hover:text-gold transition-colors"/>
              <span className="text-xs tracking-[0.15em] uppercase font-medium">
                {language === 'en' ? 'EN' : 'AR'}
              </span>
              <span className="text-white/20 text-xs">|</span>
              <span className="text-xs tracking-[0.15em] uppercase text-white/40">
                {language === 'en' ? 'AR' : 'EN'}
              </span>
            </button>
          </div>
        </div>

        {/* Bottom hairline */}
        <div className="h-px w-full bg-white/20"/>
      </motion.nav>

      <BurgerMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
};
