import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, HomeIcon, LayoutDashboardIcon, ZapIcon, CalendarIcon, SparklesIcon, MailIcon, UserIcon, SettingsIcon, ImageIcon, CreditCardIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useApp } from '../contexts/AppContext';
import { Link, useLocation } from 'react-router-dom';

interface BurgerMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const authedMenuItems = [
  { key: 'home', href: '/', icon: HomeIcon },
  { key: 'dashboard', href: '/dashboard', icon: LayoutDashboardIcon },
  { key: 'events', href: '/events', icon: ZapIcon },
  { key: 'gallery', href: '/gallery', icon: ImageIcon },
  { key: 'calendar', href: '/calendar', icon: CalendarIcon },
  { key: 'aiAssistant', href: '/ai', icon: SparklesIcon },
  { key: 'pricing', href: '/upgrade', icon: CreditCardIcon },
  { key: 'profile', href: '/profile', icon: UserIcon },
  { key: 'settings', href: '/settings', icon: SettingsIcon },
  { key: 'contact', href: '#contact', icon: MailIcon },
];

const publicMenuItems = [
  { key: 'home', href: '/#hero', icon: HomeIcon },
  { key: 'howItWorks', href: '/#how-it-works', icon: ZapIcon },
  { key: 'aiAssistant', href: '/#ai-features', icon: SparklesIcon },
  { key: 'gallery', href: '/gallery', icon: ImageIcon },
  { key: 'pricing', href: '/login', icon: CreditCardIcon },
  { key: 'contact', href: '#contact', icon: MailIcon },
];

export const BurgerMenu: React.FC<BurgerMenuProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { isAuthenticated } = useApp();
  const location = useLocation();
  const menuItems = isAuthenticated ? authedMenuItems : publicMenuItems;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
          />

          {/* Sidebar drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="fixed top-0 left-0 h-full w-72 z-[100] bg-graphite flex flex-col overflow-hidden"
          >
            {/* Gold top accent line */}
            <div className="h-[3px] w-full bg-gradient-to-r from-gold to-gold-light" />

            {/* Header */}
            <div className="flex items-center justify-between px-7 pt-8 pb-6">
              <span className="text-white font-serif text-2xl tracking-[0.25em] uppercase">PlanIt</span>
              <button
                onClick={onClose}
                className="text-neutral-light hover:text-gold transition-colors duration-200 p-1"
              >
                <XIcon size={22} strokeWidth={1.5} />
              </button>
            </div>

            {/* Thin divider */}
            <div className="h-px mx-7 bg-white/10 mb-6" />

            {/* Nav links */}
            <nav className="flex-1 px-4 overflow-y-auto">
              {menuItems.map((item, index) => {
                const isActive = item.href.startsWith('#')
                  ? location.hash === item.href
                  : location.pathname + location.hash === item.href || location.pathname === item.href;
                const Icon = item.icon;

                // For hash-only links or /#section links, use smooth scroll
                const isHashLink = item.href.startsWith('#') || item.href.includes('/#');

                const handleClick = (e: React.MouseEvent) => {
                  onClose();
                  if (isHashLink) {
                    e.preventDefault();
                    const hash = item.href.includes('#') ? item.href.split('#')[1] : '';
                    if (!hash) return;
                    // If not on homepage, navigate there first
                    if (window.location.pathname !== '/') {
                      window.location.href = `/#${hash}`;
                      return;
                    }
                    const el = document.getElementById(hash);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                };

                return (
                  <motion.div
                    key={item.key}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + index * 0.06, duration: 0.35, ease: 'easeOut' }}
                  >
                    <Link
                      to={item.href}
                      onClick={handleClick}
                      className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl mb-1 transition-all duration-200 group
                        ${isActive
                          ? 'bg-gold/15 text-gold'
                          : 'text-neutral-light hover:bg-white/5 hover:text-white'
                        }`}
                    >
                      <Icon
                        size={17}
                        strokeWidth={1.5}
                        className={`transition-colors ${isActive ? 'text-gold' : 'text-neutral group-hover:text-gold'}`}
                      />
                      <span className="text-sm tracking-wide">
                        {t(item.key)}
                      </span>
                      {isActive && (
                        <motion.div
                          layoutId="sidebar-active"
                          className="ml-auto w-1 h-4 rounded-full bg-gold"
                        />
                      )}
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Bottom CTA */}
            {!isAuthenticated && (
              <div className="px-6 pb-8 pt-4 border-t border-white/10 mt-4">
                <Link
                  to="/register"
                  onClick={onClose}
                  className="block w-full text-center bg-gold hover:bg-gold-dark text-graphite font-semibold text-sm py-3.5 rounded-xl transition-all duration-200 tracking-wide"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  onClick={onClose}
                  className="block w-full text-center text-neutral-light hover:text-white text-sm py-3 mt-2 transition-colors"
                >
                  {t('login') || 'Sign In'}
                </Link>
              </div>
            )}

            {/* Decorative 3D orbs */}
            <div className="absolute top-32 right-0 w-32 h-32 bg-gold/5 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-32 left-0 w-24 h-24 bg-emerald/5 rounded-full blur-2xl pointer-events-none" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
