import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MailIcon, LockIcon, UserIcon, EyeIcon, EyeOffIcon, CheckIcon, ShieldCheckIcon, ArrowLeftIcon, RefreshCwIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const Sphere = ({ size, top, left, right, bottom, delay=0, opacity=0.9 }:
  { size:number; top?:string; left?:string; right?:string; bottom?:string; delay?:number; opacity?:number }) => (
  <motion.div className="absolute rounded-full pointer-events-none"
    style={{ width:size, height:size, top, left, right, bottom,
      background:`radial-gradient(circle at 35% 35%, #e8c97a 0%, #c9a24a 30%, #7a5a1a 60%, #2a1a04 85%, #0d0802 100%)`,
      boxShadow:`inset -${size*.12}px -${size*.08}px ${size*.3}px rgba(0,0,0,0.7), inset ${size*.08}px ${size*.06}px ${size*.2}px rgba(255,220,120,0.25), 0 ${size*.1}px ${size*.35}px rgba(0,0,0,0.55)`,
      opacity }}
    animate={{ y:[0,-14,0], rotate:[0,-4,0] }}
    transition={{ duration:7+delay*1.3, repeat:Infinity, ease:'easeInOut', delay }} />
);

const iStyle = { background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' };
type Stage = 'form' | 'verify';

export const RegisterPage: React.FC = () => {
  const [stage, setStage] = useState<Stage>('form');
  const [form, setForm] = useState({ name:'', email:'', password:'', confirm:'' });
  const [code, setCode] = useState(['','','','','','']);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const codeRefs = useRef<(HTMLInputElement|null)[]>([]);
  const { register, sendVerifyCode } = useApp();
  const navigate = useNavigate();
  const googleAuthUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`;

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const set = (k:string) => (e:React.ChangeEvent<HTMLInputElement>) => setForm(p=>({...p,[k]:e.target.value}));

  const handleCodeInput = (idx: number, val: string) => {
    const digit = val.replace(/\D/g,'').slice(-1);
    const next = [...code]; next[idx] = digit; setCode(next);
    if (digit && idx < 5) codeRefs.current[idx+1]?.focus();
    if (!digit && idx > 0) codeRefs.current[idx-1]?.focus();
  };

  const handleCodePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);
    if (pasted.length === 6) { setCode(pasted.split('')); codeRefs.current[5]?.focus(); }
  };

  const handleCodeKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) codeRefs.current[idx-1]?.focus();
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true); setError('');
    try {
      const result = await register(form.name, form.email, form.password);
      if ((result as any)?.requiresVerification) { setStage('verify'); setResendTimer(60); }
      else navigate('/dashboard');
    } catch(err:any) { setError(err.message||'Registration failed'); }
    finally { setLoading(false); }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = code.join('');
    if (fullCode.length < 6) { setError('Please enter the complete 6-digit code'); return; }
    setLoading(true); setError('');
    try { await register(form.name, form.email, form.password, fullCode); navigate('/dashboard'); }
    catch(err:any) { setError(err.message||'Invalid code'); }
    finally { setLoading(false); }
  };

  const handleResend = async () => {
    setResendLoading(true); setError('');
    try {
      await sendVerifyCode(form.email, form.name);
      setCode(['','','','','','']); setResendTimer(60);
      codeRefs.current[0]?.focus();
    } catch(err:any) { setError(err.message||'Failed to resend'); }
    finally { setResendLoading(false); }
  };

  const strength = form.password.length>=8?(form.password.match(/[A-Z]/)?(form.password.match(/[0-9]/)?3:2):1):form.password.length>0?1:0;
  const sColor = ['transparent','#ef4444','#C9A24A','#10B981'][strength];

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden py-8"
      style={{ background:'radial-gradient(ellipse at 50% 0%, #1c1206 0%, #0d0d0d 45%, #060606 100%)' }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[120px]"
          style={{ background:'radial-gradient(ellipse, rgba(201,162,74,0.10) 0%, transparent 70%)' }} />
      </div>
      <Sphere size={110} top="3%"    right="4%"  delay={0}   opacity={0.85}/>
      <Sphere size={75}  top="8%"    left="8%"   delay={1.5} opacity={0.8} />
      <Sphere size={155} top="20%"   left="-4%"  delay={0.7} opacity={0.75}/>
      <Sphere size={90}  top="45%"   right="-2%" delay={2.2} opacity={0.8} />
      <Sphere size={120} bottom="4%" right="5%"  delay={1.1} opacity={0.8} />
      <Sphere size={70}  bottom="9%" left="3%"   delay={0.9} opacity={0.75}/>

      <motion.div initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.6, ease:'easeOut' }}
        className="relative z-10 w-full max-w-3xl mx-4">
        <div className="text-center mb-8">
          <Link to="/"><span className="font-serif text-3xl tracking-[0.3em] uppercase" style={{ color:'#C9A24A' }}>PlanIt</span></Link>
          <p className="text-white/40 text-xs tracking-[0.2em] uppercase mt-1">Event Planning</p>
        </div>

        <AnimatePresence mode="wait">
          {stage === 'form' ? (
            <motion.div key="form" initial={{ opacity:0, x:-20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:-20 }}
              className="rounded-3xl p-8 border border-white/8" style={{ background:'rgba(255,255,255,0.04)', backdropFilter:'blur(24px)' }}>
              <h2 className="text-white font-serif text-3xl text-center mb-1">Get Started Now</h2>
              <p className="text-white/40 text-sm text-center mb-8">Create your free account · Verify via email</p>
              {error && (
                <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                  className="mb-4 p-3 rounded-xl text-sm text-center"
                  style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)', color:'#fca5a5' }}>
                  {error}
                </motion.div>
              )}
              <form onSubmit={handleSubmitForm} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[{k:'name',label:'Full Name',type:'text',Icon:UserIcon,ph:'Your full name'},{k:'email',label:'Email address',type:'email',Icon:MailIcon,ph:'Enter your email'}]
                  .map(({k,label,type,Icon,ph})=>(
                  <div key={k}>
                    <label className="block text-white/50 text-xs font-medium mb-1.5 tracking-wide">{label}</label>
                    <div className="relative">
                      <Icon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                      <input type={type} value={(form as any)[k]} onChange={set(k)} placeholder={ph} required
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors" style={iStyle} />
                    </div>
                  </div>
                ))}
                <div>
                  <label className="block text-white/50 text-xs font-medium mb-1.5 tracking-wide">Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input type={showPw?'text':'password'} value={form.password} onChange={set('password')} placeholder="Min. 6 characters" required
                      className="w-full pl-10 pr-11 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors" style={iStyle} />
                    <button type="button" onClick={()=>setShowPw(p=>!p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60">
                      {showPw?<EyeOffIcon size={14}/>:<EyeIcon size={14}/>}
                    </button>
                  </div>
                  {form.password && (
                    <div className="flex gap-1 mt-2">
                      {[1,2,3].map(i=><div key={i} className="h-1 flex-1 rounded-full transition-all duration-300" style={{ background: i<=strength ? sColor : 'rgba(255,255,255,0.1)' }} />)}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-white/50 text-xs font-medium mb-1.5 tracking-wide">Confirm Password</label>
                  <div className="relative">
                    <LockIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                    <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" required
                      className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-white/20 outline-none transition-colors" style={iStyle} />
                    {form.confirm && form.confirm===form.password && <CheckIcon size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-400" />}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <button type="submit" disabled={loading}
                    className="w-full py-3.5 rounded-xl font-semibold text-sm text-graphite transition-all duration-200 hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
                    style={{ background:'linear-gradient(135deg, #C9A24A, #e8c97a)' }}>
                    {loading ? <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:0.7,ease:'linear'}} className="w-4 h-4 border-2 border-graphite/30 border-t-graphite rounded-full" /> : <>Continue <MailIcon size={14}/></>}
                  </button>
                </div>
              </form>
              <div className="my-6 flex items-center gap-3">
                <div className="flex-1 h-px" style={{ background:'rgba(255,255,255,0.08)' }} />
                <span className="text-white/25 text-xs">or</span>
                <div className="flex-1 h-px" style={{ background:'rgba(255,255,255,0.08)' }} />
              </div>
              <a href={googleAuthUrl} className="flex items-center justify-center gap-3 w-full py-3 rounded-xl text-sm text-white/70 hover:text-white transition-colors"
                style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </a>
              <p className="text-center text-white/30 text-xs mt-6">
                Already have an account?{' '}
                <Link to="/login" className="text-gold hover:text-gold/80 font-medium transition-colors">Sign in</Link>
              </p>
            </motion.div>
          ) : (
            <motion.div key="verify" initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }} exit={{ opacity:0, x:20 }}
              className="rounded-3xl p-8 border border-white/8 max-w-md mx-auto"
              style={{ background:'rgba(255,255,255,0.04)', backdropFilter:'blur(24px)' }}>
              <button onClick={()=>{setStage('form');setError('');}} className="flex items-center gap-2 text-white/40 hover:text-white/70 text-xs mb-6 transition-colors">
                <ArrowLeftIcon size={12}/> Back
              </button>
              <div className="text-center mb-8">
                <motion.div initial={{ scale:0 }} animate={{ scale:1 }} transition={{ type:'spring', stiffness:200 }}
                  className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
                  style={{ background:'rgba(201,162,74,0.12)', border:'1px solid rgba(201,162,74,0.3)' }}>
                  <ShieldCheckIcon size={28} style={{ color:'#C9A24A' }} />
                </motion.div>
                <h2 className="text-white font-serif text-3xl mb-2">Verify Your Email</h2>
                <p className="text-white/40 text-sm">We sent a 6-digit code to</p>
                <p className="font-semibold text-sm mt-1" style={{ color:'#C9A24A' }}>{form.email}</p>
              </div>
              {error && (
                <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                  className="mb-4 p-3 rounded-xl text-sm text-center"
                  style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)', color:'#fca5a5' }}>
                  {error}
                </motion.div>
              )}
              <form onSubmit={handleVerify}>
                <div className="flex gap-2 sm:gap-3 justify-center mb-8" onPaste={handleCodePaste}>
                  {code.map((digit, i) => (
                    <motion.input key={i} ref={el => { codeRefs.current[i] = el; }}
                      type="text" inputMode="numeric" maxLength={1} value={digit}
                      onChange={e => handleCodeInput(i, e.target.value)}
                      onKeyDown={e => handleCodeKeyDown(i, e)}
                      initial={{ scale:0.9, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ delay: i * 0.06 }}
                      className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl font-bold text-white rounded-xl outline-none transition-all duration-200 focus:ring-2 focus:ring-gold/40"
                      style={{
                        background: digit ? 'rgba(201,162,74,0.15)' : 'rgba(255,255,255,0.06)',
                        border: digit ? '2px solid rgba(201,162,74,0.6)' : '1px solid rgba(255,255,255,0.1)',
                        color: digit ? '#C9A24A' : 'white',
                      }} />
                  ))}
                </div>
                <button type="submit" disabled={loading || code.join('').length < 6}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm text-graphite transition-all duration-200 hover:opacity-90 disabled:opacity-40 flex items-center justify-center gap-2 mb-5"
                  style={{ background:'linear-gradient(135deg, #C9A24A, #e8c97a)' }}>
                  {loading ? <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:0.7,ease:'linear'}} className="w-4 h-4 border-2 border-graphite/30 border-t-graphite rounded-full" /> : <><CheckIcon size={15}/> Verify & Create Account</>}
                </button>
              </form>
              <div className="text-center">
                <p className="text-white/30 text-xs mb-3">Didn't receive the code?</p>
                {resendTimer > 0 ? (
                  <p className="text-white/40 text-xs">Resend in <span style={{ color:'#C9A24A' }}>{resendTimer}s</span></p>
                ) : (
                  <button onClick={handleResend} disabled={resendLoading}
                    className="flex items-center gap-2 text-xs mx-auto transition-colors disabled:opacity-50 hover:opacity-80"
                    style={{ color:'#C9A24A' }}>
                    {resendLoading ? <motion.div animate={{rotate:360}} transition={{repeat:Infinity,duration:0.7,ease:'linear'}} className="w-3 h-3 border border-gold/30 border-t-gold rounded-full" /> : <RefreshCwIcon size={12}/>}
                    Resend new code
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
