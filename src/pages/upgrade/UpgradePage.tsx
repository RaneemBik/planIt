import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  SparklesIcon, CheckIcon, ArrowLeftIcon, CreditCardIcon, LockIcon,
  XIcon, ZapIcon, ShieldCheckIcon, HeadphonesIcon,
  TrendingUpIcon, CalendarCheckIcon, StarIcon,
  ChevronDownIcon, AlertCircleIcon, CrownIcon, XCircleIcon,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const STRIPE_TEST_CARDS = [
  { number: '4242 4242 4242 4242', label: 'Always succeeds' },
  { number: '4000 0000 0000 0002', label: 'Always declined' },
];

type BillingCycle = 'monthly' | 'yearly';

const PLANS: Record<BillingCycle, {
  label: string; price: string; priceNum: number; period: string;
  desc: string; badge?: string; savings?: string;
}> = {
  monthly: {
    label: 'Monthly',
    price: '$10',
    priceNum: 10,
    period: '/month',
    desc: 'Billed monthly. Cancel anytime.',
  },
  yearly: {
    label: 'Yearly',
    price: '$100',
    priceNum: 100,
    period: '/year',
    desc: 'Billed annually.',
    badge: 'Best Value',
    savings: 'Save $20/year',
  },
};

const FEATURES = [
  { icon: SparklesIcon,     label: 'Unlimited AI event creation',       desc: 'No limits on AI-powered events'       },
  { icon: ZapIcon,          label: 'AI budget analysis for all events', desc: 'Smart insights on every event'        },
  { icon: TrendingUpIcon,   label: 'AI risk detection & suggestions',   desc: 'Proactive warnings & recommendations' },
  { icon: CalendarCheckIcon,label: 'AI-generated smart checklists',     desc: 'Auto-tailored to your event type'     },
  { icon: HeadphonesIcon,   label: 'Priority support',                  desc: 'Get help when you need it most'       },
  { icon: ShieldCheckIcon,  label: 'Secure Stripe payments',            desc: 'PCI-compliant, encrypted transactions'},
];

const FAQ = [
  { q: 'Can I cancel anytime?',             a: 'Yes — cancel your monthly plan at any time. Your access continues until the end of the billing period.' },
  { q: 'Is the yearly plan refundable?',    a: "Yearly plans can be refunded within 14 days of purchase if you haven't used the AI features." },
  { q: 'What payment methods are accepted?',a: 'We accept all major credit and debit cards via Stripe. Your card data never touches our servers.' },
  { q: 'Will AI features work immediately?',a: 'Yes — AI features are unlocked instantly after a successful payment.' },
];

export const UpgradePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { unlockPremium, isPremium, user, cancelSubscription } = useApp();
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelConfirm, setCancelConfirm] = useState(false);
  const [cancelDone, setCancelDone] = useState(false);

  const [billing, setBilling] = useState<BillingCycle>(
    (searchParams.get('plan') as BillingCycle) || 'yearly'
  );
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);
  const [openFaq,  setOpenFaq]  = useState<number | null>(null);
  const [cardForm, setCardForm] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [cardBrand, setCardBrand] = useState('');

  const plan = PLANS[billing];

  useEffect(() => {
    const n = cardForm.number.replace(/\s/g, '');
    if (n.startsWith('4')) setCardBrand('Visa');
    else if (n.startsWith('5')) setCardBrand('Mastercard');
    else if (n.startsWith('3')) setCardBrand('Amex');
    else setCardBrand('');
  }, [cardForm.number]);

  const formatCard   = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardForm.number || !cardForm.expiry || !cardForm.cvc || !cardForm.name) {
      setError('Please fill in all card details'); return;
    }
    const rawNum = cardForm.number.replace(/\s/g, '');
    if (rawNum.length < 16) { setError('Please enter a valid 16-digit card number'); return; }
    if (cardForm.expiry.length < 5) { setError('Please enter a valid expiry date (MM/YY)'); return; }
    if (cardForm.cvc.length < 3)   { setError('Please enter a valid CVC'); return; }

    setLoading(true); setError('');
    try {
      const last4 = rawNum.slice(-4);
      await unlockPremium(billing, last4);
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 3000);
    } catch (err: any) {
      if (err.status === 402 || rawNum === '4000000000000002') {
        setError('Your card was declined. Please use a different card.');
      } else {
        setError(err.message || 'Payment failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ─────────────────────────────────────────────────── */
  if (success) return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="text-center max-w-md px-6"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.3, 1] }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 relative"
          style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
        >
          <CheckIcon size={44} className="text-white" strokeWidth={2.5} />
          {[0,1,2].map(i => (
            <motion.div key={i}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 2.8, opacity: 0 }}
              transition={{ duration: 1, delay: 0.3 + i * 0.25, repeat: Infinity }}
              className="absolute inset-0 rounded-full border-2 border-emerald-400"
            />
          ))}
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/30 mb-4">
            <SparklesIcon size={13} className="text-gold" />
            <span className="text-xs font-semibold text-gold uppercase tracking-widest">Premium Activated</span>
          </div>
          <h2 className="font-serif text-4xl text-graphite mb-3">Welcome to Premium!</h2>
          <p className="text-neutral mb-2">
            Your <span className="font-semibold text-graphite capitalize">{billing}</span> plan is now active.
          </p>
          <p className="text-sm text-neutral">All AI features are unlocked. Redirecting to dashboard…</p>
          <div className="mt-6 flex justify-center">
            <div className="h-1 rounded-full bg-neutral-200 w-48 overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 3, ease: 'linear' }}
                className="h-full rounded-full bg-gold"
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );

  /* ── Already premium ────────────────────────────────────────────────── */
  const handleCancelSub = async () => {
    setCancelLoading(true);
    try { await cancelSubscription(); setCancelDone(true); setCancelConfirm(false); }
    catch(e) { console.error(e); }
    finally { setCancelLoading(false); }
  };

  if (isPremium) {
    const isCancelled = user?.subscriptionCancelled;
    const plan = user?.premiumPlan;
    const premiumEnds = user?.premiumEnds;
    const premiumSince = user?.premiumSince;
    const fmtDate = (d?: string) => d ? new Date(d).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric', hour:'2-digit', minute:'2-digit' }) : '—';
    return (
      <div className="max-w-2xl mx-auto py-10">
        <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-5 relative"
              style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)', boxShadow:'0 8px 32px rgba(201,162,74,0.35)' }}>
              <StarIcon size={36} className="text-graphite" />
              {!isCancelled && (
                <motion.div animate={{ scale:[1,1.15,1] }} transition={{ repeat:Infinity, duration:2 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px]"
                  style={{ background:'#10B981' }}>✓</motion.div>
              )}
            </div>
            <h2 className="font-serif text-4xl text-graphite mb-2">
              {isCancelled ? 'Subscription Cancelled' : 'Premium Active'}
            </h2>
            <p className="text-neutral">
              {isCancelled
                ? `Your access continues until ${fmtDate(premiumEnds)}`
                : 'You have full access to all Premium features'}
            </p>
          </div>

          {/* Plan details card */}
          <div className="bg-white rounded-2xl border border-neutral-100 shadow-glass overflow-hidden mb-6">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between"
              style={{ background: isCancelled ? 'rgba(239,68,68,0.04)' : 'rgba(201,162,74,0.06)' }}>
              <span className="font-semibold text-sm text-graphite">Subscription Details</span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${isCancelled ? 'bg-red-50 text-red-500 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                {isCancelled ? 'Cancelled' : 'Active'}
              </span>
            </div>
            <div className="divide-y divide-neutral-50">
              {[
                ['Plan', `${plan === 'yearly' ? 'Yearly' : plan === 'monthly' ? 'Monthly' : 'Lifetime'} Premium`],
                ['Amount', plan === 'yearly' ? '$100/year' : plan === 'monthly' ? '$10/month' : 'One-time'],
                ['Started', fmtDate(premiumSince)],
                ...(premiumEnds ? [[isCancelled ? 'Access Until' : 'Renews On', fmtDate(premiumEnds)]] : []),
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between px-6 py-3.5">
                  <span className="text-sm text-neutral">{label}</span>
                  <span className={`text-sm font-semibold ${label === (isCancelled ? 'Access Until' : 'Renews On') ? 'text-gold' : 'text-graphite'}`}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Features unlocked */}
          <div className="bg-white rounded-2xl border border-neutral-100 p-6 mb-6">
            <h3 className="font-semibold text-sm text-graphite mb-4">What's Included</h3>
            <div className="grid grid-cols-2 gap-3">
              {FEATURES.map(f => { const Icon = f.icon; return (
                <div key={f.label} className="flex items-center gap-2.5 p-3 rounded-xl" style={{ background:'rgba(201,162,74,0.05)', border:'1px solid rgba(201,162,74,0.12)' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:'rgba(201,162,74,0.15)' }}>
                    <Icon size={13} className="text-gold" />
                  </div>
                  <span className="text-xs font-medium text-graphite leading-tight">{f.label}</span>
                </div>
              );})}
            </div>
          </div>

          {/* Cancel / Resubscribe */}
          {plan !== 'lifetime' && (
            <div className="bg-white rounded-2xl border border-neutral-100 p-6">
              {!isCancelled && !cancelDone ? (
                <>
                  <h3 className="font-semibold text-sm text-graphite mb-1">Cancel Subscription</h3>
                  <p className="text-xs text-neutral mb-4">You'll retain full Premium access until {fmtDate(premiumEnds)}. <strong>Payments already made are non-refundable.</strong></p>
                  {!cancelConfirm ? (
                    <button onClick={() => setCancelConfirm(true)} className="text-sm text-red-400 hover:text-red-500 border border-red-100 hover:border-red-200 px-4 py-2 rounded-xl transition-all hover:bg-red-50">
                      Cancel my subscription
                    </button>
                  ) : (
                    <motion.div initial={{ opacity:0, y:-8 }} animate={{ opacity:1, y:0 }}
                      className="p-4 rounded-xl border border-red-100 bg-red-50">
                      <p className="text-sm text-graphite font-semibold mb-1">Are you sure?</p>
                      <p className="text-xs text-neutral mb-3">This will cancel your {plan} subscription. Access continues until {fmtDate(premiumEnds)}. No refunds.</p>
                      <div className="flex gap-3">
                        <button onClick={handleCancelSub} disabled={cancelLoading}
                          className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-all disabled:opacity-50"
                          style={{ background:'#ef4444' }}>
                          {cancelLoading ? 'Cancelling...' : 'Yes, cancel subscription'}
                        </button>
                        <button onClick={() => setCancelConfirm(false)} className="px-4 py-2 rounded-xl text-xs font-semibold text-graphite border border-neutral-200 hover:bg-neutral-50 transition-all">
                          Keep Premium
                        </button>
                      </div>
                    </motion.div>
                  )}
                </>
              ) : (
                <div className="text-center py-4">
                  {isCancelled ? (
                    <>
                      <p className="text-sm text-graphite mb-4">Want to keep your Premium benefits after {fmtDate(premiumEnds)}?</p>
                      <button onClick={() => navigate('/upgrade?plan=monthly')} className="px-6 py-2.5 rounded-xl text-sm font-semibold text-graphite transition-all hover:shadow-gold"
                        style={{ background:'linear-gradient(135deg,#C9A24A,#e8c97a)' }}>
                        Resubscribe to Premium
                      </button>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 justify-center text-emerald-600">
                      <CheckIcon size={16} /> <span className="text-sm font-medium">Subscription cancelled successfully</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="text-center mt-6">
            <button onClick={() => navigate('/dashboard')} className="text-sm text-neutral hover:text-graphite transition-colors">
              ← Back to Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>

        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-neutral hover:text-graphite text-sm mb-8 group transition-colors">
          <ArrowLeftIcon size={14} className="group-hover:-translate-x-1 transition-transform" /> Back
        </button>

        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full mb-5"
            style={{ background: 'rgba(201,162,74,0.1)', border: '1px solid rgba(201,162,74,0.35)' }}
          >
            <SparklesIcon size={15} className="text-gold" />
            <span className="text-xs font-bold text-gold uppercase tracking-[0.15em]">Upgrade to Premium</span>
          </motion.div>
          <h1 className="font-serif text-4xl md:text-5xl text-graphite mb-4 leading-tight">
            Unlock the Full Power<br />
            <span style={{ background: 'linear-gradient(135deg, #C9A24A, #e8c97a)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              of AI Planning
            </span>
          </h1>
          <p className="text-neutral text-base max-w-xl mx-auto leading-relaxed">
            Your first event includes AI features free. Upgrade to keep AI working on every event you create.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex items-center p-1.5 rounded-2xl bg-neutral-100 border border-neutral-200">
            {(['monthly', 'yearly'] as BillingCycle[]).map(b => (
              <button key={b} onClick={() => setBilling(b)}
                className={`relative px-8 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${billing === b ? 'text-graphite shadow-sm' : 'text-neutral hover:text-graphite'}`}
                style={billing === b ? { background: '#C9A24A' } : {}}>
                {b === 'yearly' && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold text-white whitespace-nowrap"
                    style={{ background: '#10B981' }}>
                    Save 17%
                  </span>
                )}
                {b.charAt(0).toUpperCase() + b.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Left: Plan card + features */}
          <div className="lg:col-span-2 space-y-6">

            {/* Dark plan card */}
            <motion.div
              key={billing}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl overflow-hidden"
              style={{
                background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
                border: '1px solid rgba(201,162,74,0.35)',
              }}
            >
              <div className="p-6 pb-4">
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <SparklesIcon size={15} className="text-gold" />
                      <span className="text-xs font-bold text-gold uppercase tracking-widest">PlanIt Premium</span>
                    </div>
                    <p className="text-white/50 text-xs">{plan.desc}</p>
                  </div>
                  {plan.badge && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold text-graphite"
                      style={{ background: '#C9A24A' }}>
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="flex items-end gap-1 mb-2">
                  <span className="font-serif text-5xl text-white">{plan.price}</span>
                  <span className="text-white/40 text-sm mb-2">{plan.period}</span>
                </div>
                {plan.savings && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-4 rounded-full bg-emerald-500/20 flex items-center justify-center">
                      <CheckIcon size={10} className="text-emerald-400" />
                    </div>
                    <span className="text-emerald-400 text-xs font-semibold">{plan.savings} vs monthly</span>
                  </div>
                )}
              </div>
              <div className="mx-6 h-px bg-white/10" />
              <div className="p-6 pt-4 space-y-3">
                {['Unlimited AI events', 'AI budget analysis', 'AI risk detection', 'Smart checklists', 'Priority support'].map(f => (
                  <div key={f} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(201,162,74,0.2)' }}>
                      <CheckIcon size={11} className="text-gold" />
                    </div>
                    <span className="text-white/75 text-sm">{f}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Security */}
            <div className="flex items-center justify-center gap-4 py-2">
              {[
                { icon: LockIcon, label: 'SSL Encrypted' },
                { icon: ShieldCheckIcon, label: 'PCI Compliant' },
                { icon: CreditCardIcon, label: 'Stripe Secured' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-1.5 text-xs text-neutral">
                  <Icon size={12} className="text-emerald-500" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Payment form */}
          <div className="lg:col-span-3 space-y-6">

            {/* Features grid */}
            <div className="bg-white rounded-2xl border border-neutral-100 p-6">
              <h3 className="font-serif text-lg text-graphite mb-5">Everything included</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FEATURES.map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ background: 'rgba(201,162,74,0.1)' }}>
                      <Icon size={15} className="text-gold" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-graphite">{label}</p>
                      <p className="text-xs text-neutral mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment form */}
            <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              {/* Header */}
              <div className="px-6 py-5 border-b border-neutral-100"
                style={{ background: 'linear-gradient(135deg, rgba(201,162,74,0.06), rgba(201,162,74,0.02))' }}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: 'rgba(201,162,74,0.1)' }}>
                      <CreditCardIcon size={18} className="text-gold" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg text-graphite">Payment Details</h3>
                      <p className="text-xs text-neutral flex items-center gap-1">
                        <LockIcon size={10} className="text-emerald-500" />
                        Secured by Stripe — Sandbox Mode
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-neutral">Total today</p>
                    <p className="font-serif text-2xl text-graphite">{plan.price}</p>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="mb-5 p-4 rounded-xl text-sm text-red-600 bg-red-50 border border-red-200 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <AlertCircleIcon size={16} className="text-red-500 flex-shrink-0" />
                        {error}
                      </div>
                      <button onClick={() => setError('')} className="text-red-400 hover:text-red-600 flex-shrink-0">
                        <XIcon size={14} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-graphite uppercase tracking-widest mb-2">Cardholder Name</label>
                    <input
                      value={cardForm.name}
                      onChange={e => setCardForm(p => ({ ...p, name: e.target.value }))}
                      placeholder="John Smith"
                      className="w-full px-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all bg-neutral-50 focus:bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-graphite uppercase tracking-widest mb-2">Card Number</label>
                    <div className="relative">
                      <input
                        value={cardForm.number}
                        onChange={e => setCardForm(p => ({ ...p, number: formatCard(e.target.value) }))}
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                        className="w-full px-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all font-mono bg-neutral-50 focus:bg-white pr-20"
                      />
                      {cardBrand && (
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-neutral px-2 py-1 rounded-lg bg-neutral-100">
                          {cardBrand}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-graphite uppercase tracking-widest mb-2">Expiry Date</label>
                      <input
                        value={cardForm.expiry}
                        onChange={e => setCardForm(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                        placeholder="MM / YY"
                        maxLength={5}
                        className="w-full px-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all font-mono bg-neutral-50 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-graphite uppercase tracking-widest mb-2">CVC / CVV</label>
                      <input
                        value={cardForm.cvc}
                        onChange={e => setCardForm(p => ({ ...p, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                        placeholder="123"
                        maxLength={4}
                        className="w-full px-4 py-3.5 border border-neutral-200 rounded-xl text-sm focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 transition-all font-mono bg-neutral-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-4 rounded-xl text-graphite font-bold text-sm flex items-center justify-center gap-2.5 disabled:opacity-60 transition-all"
                    style={{ background: 'linear-gradient(135deg, #C9A24A, #e8c97a)', boxShadow: '0 4px 20px rgba(201,162,74,0.35)' }}
                  >
                    {loading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                          className="w-5 h-5 border-2 border-graphite/30 rounded-full"
                          style={{ borderTopColor: '#111' }}
                        />
                        Processing payment…
                      </>
                    ) : (
                      <>
                        <LockIcon size={15} />
                        Pay {plan.price} — {plan.label} Plan
                      </>
                    )}
                  </motion.button>

                  {/* Test card info */}
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                    <p className="text-xs font-semibold text-blue-700 mb-2 flex items-center gap-1.5">
                      <ShieldCheckIcon size={13} />
                      Stripe Sandbox Test Mode
                    </p>
                    <div className="space-y-1.5">
                      {STRIPE_TEST_CARDS.map(c => (
                        <div key={c.number} className="flex items-center justify-between">
                          <code className="text-xs text-blue-600 font-mono">{c.number}</code>
                          <span className={`text-xs font-semibold ${c.label.includes('succeed') || c.label.includes('succeed') || c.label === 'Always succeeds' ? 'text-emerald-600' : 'text-red-500'}`}>
                            {c.label}
                          </span>
                        </div>
                      ))}
                      <p className="text-xs text-blue-500 mt-1">Any future date for expiry · Any 3-digit CVC</p>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* FAQ */}
            <div className="bg-white rounded-2xl border border-neutral-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-neutral-100">
                <h3 className="font-serif text-lg text-graphite">Frequently Asked Questions</h3>
              </div>
              <div className="divide-y divide-neutral-100">
                {FAQ.map((item, i) => (
                  <div key={i}>
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-neutral-50 transition-colors"
                    >
                      <span className="text-sm font-semibold text-graphite">{item.q}</span>
                      <motion.div animate={{ rotate: openFaq === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                        <ChevronDownIcon size={16} className="text-neutral flex-shrink-0" />
                      </motion.div>
                    </button>
                    <AnimatePresence>
                      {openFaq === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="px-6 pb-4 text-sm text-neutral leading-relaxed">{item.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </motion.div>
    </div>
  );
};
