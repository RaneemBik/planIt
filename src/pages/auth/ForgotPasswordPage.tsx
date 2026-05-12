import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MailIcon, ArrowLeftIcon, CheckCircleIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const Sphere = ({ size, top, left, right, bottom, delay=0 }:
  { size:number; top?:string; left?:string; right?:string; bottom?:string; delay?:number }) => (
  <motion.div className="absolute rounded-full pointer-events-none"
    style={{ width:size, height:size, top, left, right, bottom,
      background:'radial-gradient(circle at 35% 35%, #e8c97a 0%, #c9a24a 30%, #7a5a1a 60%, #0d0802 100%)',
      boxShadow:`inset -${size*.12}px -${size*.08}px ${size*.3}px rgba(0,0,0,0.7), 0 ${size*.1}px ${size*.35}px rgba(0,0,0,0.55)` }}
    animate={{ y:[0,-12,0] }} transition={{ duration:7+delay*1.3, repeat:Infinity, ease:'easeInOut', delay }} />
);

export const ForgotPasswordPage: React.FC = () => {
  const [email,    setEmail]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [sent,     setSent]     = useState(false);
  const [resetUrl, setResetUrl] = useState('');
  const { forgotPassword } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setError('Please enter your email address'); return; }
    setLoading(true); setError('');
    try {
      const res = await forgotPassword(email.trim().toLowerCase());
      setResetUrl(res.resetUrl);
      setSent(true);
    } catch(err: any) {
      setError(err.message || 'Failed to send reset link');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background:'radial-gradient(ellipse at 50% 0%, #1c1206 0%, #0d0d0d 45%, #060606 100%)' }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[280px] rounded-full blur-[100px]"
          style={{ background:'radial-gradient(ellipse, rgba(201,162,74,0.1) 0%, transparent 70%)' }}/>
      </div>
      <Sphere size={120} top="5%"    left="4%"   delay={0}  />
      <Sphere size={80}  top="12%"   right="7%"  delay={1.2}/>
      <Sphere size={100} bottom="8%" left="6%"   delay={1.5}/>
      <Sphere size={70}  bottom="6%" right="5%"  delay={0.8}/>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-3xl p-8 md:p-10"
          style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)', backdropFilter:'blur(20px)' }}>

          <Link to="/login" className="flex items-center gap-2 text-neutral-light text-xs mb-7 hover:text-gold transition-colors group">
            <ArrowLeftIcon size={13} className="group-hover:-translate-x-1 transition-transform"/> Back to Sign In
          </Link>

          <AnimatePresence mode="wait">
            {!sent ? (
              <motion.div key="form" initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}>
                <h1 className="font-serif text-3xl text-white mb-2">Reset Password</h1>
                <p className="text-neutral text-sm mb-8">Enter your email address and we'll generate a reset link for you.</p>

                {error && (
                  <div className="mb-4 p-3 rounded-xl text-sm text-red-400 border border-red-400/20"
                    style={{ background:'rgba(239,68,68,0.08)' }}>{error}</div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-widest mb-1.5 text-neutral">Email</label>
                    <div className="relative">
                      <MailIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral"/>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-neutral focus:outline-none transition-all"
                        style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', outline:'none' }}
                        onFocus={e => { e.target.style.borderColor = 'rgba(201,162,74,0.6)'; }}
                        onBlur={e  => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={loading}
                    className="w-full py-4 rounded-xl text-sm font-semibold text-graphite disabled:opacity-60 transition-all hover:shadow-gold"
                    style={{ background:'linear-gradient(135deg, #C9A24A, #E8C97A)' }}>
                    {loading ? 'Generating Reset Link…' : 'Send Reset Link'}
                  </button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="sent" initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }}
                className="text-center py-4">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                  style={{ background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)' }}>
                  <CheckCircleIcon size={28} className="text-emerald"/>
                </div>
                <h2 className="font-serif text-2xl text-white mb-3">Reset Link Ready</h2>
                <p className="text-neutral text-sm mb-6 leading-relaxed">
                  In production, this would be sent to <strong className="text-white">{email}</strong>.
                  For now, use the link below:
                </p>
                <div className="p-3 rounded-xl mb-5 text-left" style={{ background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)' }}>
                  <p className="text-xs text-neutral mb-1">Reset URL:</p>
                  <a href={resetUrl} className="text-gold text-xs break-all hover:underline">{resetUrl}</a>
                </div>
                <Link to={resetUrl.replace(window.location.origin, '')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-graphite transition-all"
                  style={{ background:'#C9A24A' }}>
                  Continue to Reset Password
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
