import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
const sections = ['hero', 'how-it-works', 'ai-features', 'gallery'];
export const SideNav: React.FC = () => {
  const [activeSection, setActiveSection] = useState('hero');
  useEffect(() => {
    const handleScroll = () => {
      const pageYOffset = window.scrollY;
      let newActiveSection = sections[0];
      sections.forEach((section) => {
        const element = document.getElementById(section);
        if (element) {
          const offsetTop = element.offsetTop - 300;
          if (pageYOffset >= offsetTop) {
            newActiveSection = section;
          }
        }
      });
      setActiveSection(newActiveSection);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };
  return (
    <div className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col space-y-4">
      {sections.map((section) =>
      <button
        key={section}
        onClick={() => scrollToSection(section)}
        className="relative flex items-center justify-center w-6 h-6 group">
        
          <motion.div
          animate={{
            scale: activeSection === section ? 1 : 0.5,
            backgroundColor:
            activeSection === section ? '#10B981' : '#9CA3AF'
          }}
          className="w-2 h-2 rounded-full transition-colors duration-300 group-hover:bg-emerald" />
        
        </button>
      )}
    </div>);

};