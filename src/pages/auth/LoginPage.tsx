import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MailIcon, LockIcon, EyeIcon, EyeOffIcon } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

const Sphere = ({ size, top, left, right, bottom, delay=0, opacity=0.9 }:
  { size:number; top?:string; left?:string; right?:string; bottom?:string; delay?:number; opacity?:number }) => (
  <motion.div className="absolute rounded-full pointer-events-none"
    style={{ width:size, height:size, top, left, right, bottom,
      background:`radial-gradient(circle at 35% 35%, #e8c97a 0%, #c9a24a 30%, #7a5a1a 60%, #2a1a04 85%, #0d0802 100%)`,
      boxShadow:`inset -${size*.12}px -${size*.08}px ${size*.3}px rgba(0,0,0,0.7), inset ${size*.08}px ${size*.06}px ${size*.2}px rgba(255,220,120,0.25), 0 ${size*.1}px ${size*.35}px rgba(0,0,0,0.55)`,
      opacity }}
    animate={{ y:[0,-14,0], rotate:[0,4,0] }}
    transition={{ duration:7+delay*1.3, repeat:Infinity, ease:'easeInOut', delay }} />
);

export const LoginPage: React.FC = () => {
  const [email,setEmail]     = useState('');
  const [password,setPassword] = useState('');
  const [showPw,setShowPw]   = useState(false);
  const [loading,setLoading] = useState(false);
  const [error,setError]     = useState('');
  const { login } = useApp();
  const navigate  = useNavigate();
  const location = useLocation();
  const googleAuthUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/google`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch(err:any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    const state = location.state as { error?: string } | undefined;
    if (state?.error) setError(state.error);
  }, [location.state]);

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background:'radial-gradient(ellipse at 50% 0%, #1c1206 0%, #0d0d0d 45%, #060606 100%)' }}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-[120px]"
          style={{ background:'radial-gradient(ellipse, rgba(201,162,74,0.12) 0%, transparent 70%)' }} />
      </div>
      <Sphere size={140} top="4%"   left="3%"   delay={0}   opacity={0.85} />
      <Sphere size={90}  top="10%"  right="6%"  delay={1.2} opacity={0.8}  />
      <Sphere size={170} top="22%"  right="-3%" delay={0.6} opacity={0.75} />
      <Sphere size={105} top="52%"  left="-2%"  delay={2}   opacity={0.8}  />
      <Sphere size={60}  top="40%"  right="10%" delay={3}   opacity={0.7}  />
      <Sphere size={130} bottom="5%" left="5%"  delay={1.5} opacity={0.8}  />
      <Sphere size={80}  bottom="8%" right="4%" delay={0.8} opacity={0.75} />
      <Sphere size={50}  top="68%"  left="22%"  delay={2.5} opacity={0.65} />

      <motion.div initial={{ opacity:0, y:28 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.6, ease:'easeOut' }}
        className="relative z-10 w-full max-w-3xl mx-4">
        <div className="text-center mb-8">
          <Link to="/"><span className="font-serif text-3xl tracking-[0.3em] uppercase" style={{ color:'#C9A24A' }}>PlanIt</span></Link>
          <p className="text-white/40 text-xs tracking-[0.2em] uppercase mt-1">Event Planning</p>
        </div>

        <div className="rounded-3xl p-8 border border-white/8"
          style={{ background:'rgba(255,255,255,0.04)', backdropFilter:'blur(24px)' }}>
          <h2 className="text-white font-serif text-3xl text-center mb-1">Welcome Back</h2>
          <p className="text-white/40 text-sm text-center mb-8">Sign in to continue planning</p>

          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm text-center"
              style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.25)', color:'#fca5a5' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold tracking-widest uppercase mb-2 block" style={{ color:'rgba(255,255,255,0.5)' }}>Email address</label>
              <div className="relative">
                <MailIcon size={15} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:'rgba(255,255,255,0.3)' }} />
                <input type="email" required value={email} onChange={e=>setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl text-sm text-white placeholder-white/25 focus:outline-none transition-all"
                  style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}
                  onFocus={e=>(e.target.style.borderColor='rgba(201,162,74,0.6)')}
                  onBlur={e=>(e.target.style.borderColor='rgba(255,255,255,0.1)')} />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold tracking-widest uppercase mb-2 block" style={{ color:'rgba(255,255,255,0.5)' }}>Password</label>
              <div className="relative">
                <LockIcon size={15} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color:'rgba(255,255,255,0.3)' }} />
                <input type={showPw?'text':'password'} required value={password} onChange={e=>setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl text-sm text-white placeholder-white/25 focus:outline-none transition-all"
                  style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}
                  onFocus={e=>(e.target.style.borderColor='rgba(201,162,74,0.6)')}
                  onBlur={e=>(e.target.style.borderColor='rgba(255,255,255,0.1)')} />
                <button type="button" onClick={()=>setShowPw(p=>!p)} className="absolute right-4 top-1/2 -translate-y-1/2 transition-colors" style={{ color:'rgba(255,255,255,0.3)' }}>
                  {showPw?<EyeOffIcon size={15}/>:<EyeIcon size={15}/>}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1 md:col-span-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" style={{ accentColor:'#C9A24A' }} />
                <span className="text-white/40 text-xs">Remember me</span>
              </label>
              <a href="#" className="text-xs transition-colors hover:opacity-80" style={{ color:'#C9A24A' }}>Forgot password?</a>
            </div>
            <motion.button type="submit" disabled={loading} whileTap={{ scale:0.98 }}
              className="w-full md:col-span-2 py-4 rounded-xl font-semibold text-sm tracking-wide mt-2 transition-all disabled:opacity-60"
              style={{ background:'#C9A24A', color:'#0d0d0d' }}
              whileHover={{ filter:'brightness(1.1)' }}>
              {loading?(
                <motion.div animate={{ rotate:360 }} transition={{ repeat:Infinity, duration:0.7, ease:'linear' }}
                  className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full mx-auto" />
              ):'Sign In'}
            </motion.button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="flex-1 h-px" style={{ background:'rgba(255,255,255,0.08)' }} />
            <span className="text-white/30 text-xs">or continue with</span>
            <div className="flex-1 h-px" style={{ background:'rgba(255,255,255,0.08)' }} />
          </div>
          <button type="button" onClick={() => window.location.href = googleAuthUrl}
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl text-sm font-medium transition-all border"
            style={{ background:'rgba(255,255,255,0.05)', borderColor:'rgba(255,255,255,0.12)', color:'rgba(255,255,255,0.75)' }}
            onMouseEnter={e=>((e.currentTarget as HTMLButtonElement).style.borderColor='rgba(201,162,74,0.4)')}
            onMouseLeave={e=>((e.currentTarget as HTMLButtonElement).style.borderColor='rgba(255,255,255,0.12)')}>
            <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Sign in with Google
          </button>
          <p className="text-center mt-6 text-sm" style={{ color:'rgba(255,255,255,0.35)' }}>
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold transition-colors hover:opacity-80" style={{ color:'#C9A24A' }}>Create one free</Link>
          </p>
          <p className="text-center mt-3 text-xs" style={{ color:'rgba(255,255,255,0.25)' }}>
            <Link to="/forgot-password" className="hover:text-gold transition-colors">Forgot your password?</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
