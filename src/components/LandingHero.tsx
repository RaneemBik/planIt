import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import vd1 from '../assets/vd1.mp4';
import vd2 from '../assets/vd2.mp4'
const videos = [vd1, vd2];

const FloatingOrb = ({ className, delay = 0 }: { className: string; delay?: number }) => (
  <motion.div
    className={`absolute rounded-full pointer-events-none ${className}`}
    animate={{ y: [0, -22, 0], scale: [1, 1.08, 1], opacity: [0.5, 0.8, 0.5] }}
    transition={{ duration: 7 + delay, repeat: Infinity, ease: 'easeInOut', delay }}
  />
);

export const LandingHero: React.FC = () => {
  const [currentVideo, setCurrentVideo] = useState(0);
  const { isAuthenticated } = useApp();

  useEffect(() => {
    const interval = setInterval(() => setCurrentVideo(p => (p + 1) % videos.length), 7000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section id="hero" className="relative w-full h-screen overflow-hidden bg-graphite">
      <AnimatePresence mode="wait">
        <motion.video
          key={currentVideo}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          src={videos[currentVideo]}
          autoPlay muted loop playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      </AnimatePresence>

      <div className="absolute inset-0 bg-black/55 z-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/70 z-10" />

      <FloatingOrb className="w-64 h-64 bg-gold/8 blur-3xl top-20 right-20 z-10" delay={0} />
      <FloatingOrb className="w-48 h-48 bg-emerald/8 blur-3xl bottom-32 left-16 z-10" delay={2} />
      <FloatingOrb className="w-32 h-32 bg-gold/10 blur-2xl top-1/2 left-1/3 z-10" delay={4} />

      <div className="absolute inset-0 z-20 flex flex-col items-center justify-end px-6 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 items-center">
          {isAuthenticated ? (
            <Link to="/dashboard"
              className="px-8 py-4 rounded-full text-sm tracking-widest uppercase border border-gold text-gold"
              style={{ background: 'linear-gradient(180deg, rgba(201,162,74,0.22), rgba(201,162,74,0.08))' }}>
              See Your Events
            </Link>
          ) : (
            <>
              <Link to="/register"
                className="px-8 py-4 rounded-full text-sm tracking-widest uppercase border border-gold text-gold"
                style={{ background: 'linear-gradient(180deg, rgba(201,162,74,0.22), rgba(201,162,74,0.08))' }}>
                Get Started
              </Link>
              <Link to="/login"
                className="text-white/80 hover:text-white text-sm tracking-widest uppercase border border-white/20 hover:border-white/50 px-8 py-4 rounded-full transition-all duration-300 backdrop-blur-sm">
                Sign In
              </Link>
            </>
          )}
        </motion.div>
      </div>

      <div className="absolute bottom-10 right-10 z-20 flex gap-2">
        {videos.map((_, i) => (
          <button key={i} onClick={() => setCurrentVideo(i)}
            className={`h-0.5 rounded-full transition-all duration-500 ${i === currentVideo ? 'w-8' : 'w-6 opacity-40'}`}
            style={{ background: '#C9A24A' }} />
        ))}
      </div>
    </section>
  );
};
