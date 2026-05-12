import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LockIcon, EyeIcon, EyeOffIcon, CheckCircleIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const Sphere = ({ size, top, left, right, bottom, delay=0 }:
  { size:number; top?:string; left?:string; right?:string; bottom?:string; delay?:number }) => (
  <motion.div className="absolute rounded-full pointer-events-none"
    style={{ width:size, height:size, top, left, right, bottom,
      background:'radial-gradient(circle at 35% 35%, #e8c97a 0%, #c9a24a 30%, #7a5a1a 60%, #0d0802 100%)',
      boxShadow:`inset -${size*.12}px -${size*.08}px ${size*.3}px rgba(0,0,0,0.7), 0 ${size*.1}px ${size*.35}px rgba(0,0,0,0.55)` }}
    animate={{ y:[0,-12,0] }} transition={{ duration:7+delay*1.3, repeat:Infinity, ease:'easeInOut', delay }} />
);

export const ResetPasswordPage: React.FC = () => {
  const [params]  = useSearchParams();
  const token     = params.get('token') || '';
  const [pw,  setPw]  = useState('');
  const [conf,setConf] = useState('');
  const [showPw,setShowPw] = useState(false);
  const [loading,setLoading] = useState(false);
  const [error,  setError]   = useState('');
  const [done,   setDone]    = useState(false);
  const { resetPassword } = useApp();
  const navigate = useNavigate();

  const strength = pw.length >= 8 ? (pw.match(/[A-Z]/) ? (pw.match(/[0-9]/) ? 3 : 2) : 1) : pw.length > 0 ? 1 : 0;
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];
  const strengthColors = ['', '#ef4444', '#C9A24A', '#10B981'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) { setError('Invalid or missing reset token'); return; }
    if (!pw || !conf) { setError('Please fill in both fields'); return; }
    if (pw !== conf)  { setError('Passwords do not match'); return; }
    if (pw.length < 6){ setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    try {
      await resetPassword(token, pw);
      setDone(true);
      setTimeout(() => navigate('/dashboard'), 2500);
    } catch(err: any) {
      setError(err.message || 'Failed to reset password');
    } finally { setLoading(false); }
  };

  if (!token) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'#060606' }}>
      <div className="text-center p-8">
        <p className="text-red-400 mb-4">Invalid reset link. Please request a new one.</p>
        <Link to="/forgot-password" className="text-gold hover:underline text-sm">Request new link</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background:'radial-gradient(ellipse at 50% 0%, #1c1206 0%, #0d0d0d 45%, #060606 100%)' }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[280px] rounded-full blur-[100px]"
          style={{ background:'radial-gradient(ellipse, rgba(201,162,74,0.1) 0%, transparent 70%)' }}/>
      </div>
      <Sphere size={120} top="5%"    left="4%"  delay={0}  />
      <Sphere size={80}  top="12%"   right="7%" delay={1.2}/>
      <Sphere size={100} bottom="8%" left="6%"  delay={1.5}/>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md px-6">
        <div className="rounded-3xl p-8 md:p-10"
          style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.09)', backdropFilter:'blur(20px)' }}>

          {done ? (
            <motion.div initial={{ opacity:0, scale:0.95 }} animate={{ opacity:1, scale:1 }} className="text-center py-6">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background:'rgba(16,185,129,0.12)', border:'1px solid rgba(16,185,129,0.3)' }}>
                <CheckCircleIcon size={28} className="text-emerald"/>
              </div>
              <h2 className="font-serif text-2xl text-white mb-3">Password Reset!</h2>
              <p className="text-neutral text-sm">You're being redirected to your dashboard…</p>
            </motion.div>
          ) : (
            <>
              <h1 className="font-serif text-3xl text-white mb-2">Set New Password</h1>
              <p className="text-neutral text-sm mb-8">Choose a strong password for your account.</p>

              {error && (
                <div className="mb-4 p-3 rounded-xl text-sm text-red-400 border border-red-400/20"
                  style={{ background:'rgba(239,68,68,0.08)' }}>{error}</div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest mb-1.5 text-neutral">New Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral"/>
                    <input type={showPw ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full pl-11 pr-11 py-3.5 rounded-xl text-sm text-white placeholder-neutral focus:outline-none transition-all"
                      style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}
                      onFocus={e => e.target.style.borderColor='rgba(201,162,74,0.6)'}
                      onBlur={e  => e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                    <button type="button" onClick={() => setShowPw(p => !p)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral">
                      {showPw ? <EyeOffIcon size={14}/> : <EyeIcon size={14}/>}
                    </button>
                  </div>
                  {pw.length > 0 && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1,2,3].map(i => (
                          <div key={i} className="flex-1 h-1 rounded-full transition-all"
                            style={{ background: strength >= i ? strengthColors[strength] : 'rgba(255,255,255,0.1)' }}/>
                        ))}
                      </div>
                      <p className="text-[11px]" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-widest mb-1.5 text-neutral">Confirm Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral"/>
                    <input type={showPw ? 'text' : 'password'} value={conf} onChange={e => setConf(e.target.value)}
                      placeholder="Repeat your password"
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-neutral focus:outline-none transition-all"
                      style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}
                      onFocus={e => e.target.style.borderColor='rgba(201,162,74,0.6)'}
                      onBlur={e  => e.target.style.borderColor='rgba(255,255,255,0.1)'}/>
                  </div>
                  {conf.length > 0 && pw !== conf && <p className="text-xs text-red-400 mt-1">Passwords don't match</p>}
                </div>

                <button type="submit" disabled={loading}
                  className="w-full py-4 rounded-xl text-sm font-semibold text-graphite disabled:opacity-60 transition-all hover:shadow-gold"
                  style={{ background:'linear-gradient(135deg, #C9A24A, #E8C97A)' }}>
                  {loading ? 'Resetting…' : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};
