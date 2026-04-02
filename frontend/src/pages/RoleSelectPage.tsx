import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';

const ICON = (d: string) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
);

const MAIN_ROLES = [
  { value: 'admin', label: 'Admin', desc: 'Full access — create projects, manage team, all workstreams', icon: ICON('M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5') },
  { value: 'buy_side', label: 'Buy Side', desc: 'Send document requests, run AI due diligence, review findings', icon: ICON('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'), hasSub: true },
  { value: 'sell_side', label: 'Sell Side', desc: 'Upload documents, respond to buyer requests, track status', icon: ICON('M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z') },
];

const BUY_SUB_ROLES = [
  { value: 'buy_side_legal', label: 'Legal', desc: 'Contracts, litigation, IP, regulatory compliance', icon: ICON('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z') },
  { value: 'buy_side_tax', label: 'Tax', desc: 'Tax structure, transfer pricing, VAT, R&D credits', icon: ICON('M4 7h16M4 12h16M4 17h10') },
  { value: 'buy_side_commercial', label: 'Commercial', desc: 'Revenue, EBITDA, working capital, cash flow', icon: ICON('M18 20V10M12 20V4M6 20v-6') },
];

export default function RoleSelectPage() {
  const navigate = useNavigate();
  const { user, updateRole } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState('');
  const [showBuySub, setShowBuySub] = useState(false);

  const handleSelect = async (role: string) => {
    setLoading(role);
    try {
      await updateRole(role);
      navigate('/projects');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set role');
    } finally {
      setLoading('');
    }
  };

  const handleMainClick = (role: typeof MAIN_ROLES[0]) => {
    if (role.hasSub) {
      setShowBuySub(true);
    } else {
      handleSelect(role.value);
    }
  };

  const isActive = (val: string) => user?.role === val;
  const isBuyActive = user?.role?.startsWith('buy_side');

  return (
    <div className="min-h-screen flex flex-col relative">
      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <AbyssLogo size="sm" />
        <span className="text-sm" style={{ color: 'var(--text-mid)' }}>{user?.name}</span>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-10 pb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-semibold text-[24px] md:text-[30px] text-center"
          style={{ color: 'var(--text-bright)', letterSpacing: '-0.02em' }}
        >
          {showBuySub ? 'Select your workstream' : 'Select your role'}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-2 text-[13px] text-center max-w-md"
          style={{ color: 'var(--text-abyss)' }}
        >
          {showBuySub
            ? 'Choose which area of due diligence you focus on.'
            : 'This determines your access level and AI analysis perspective.'}
        </motion.p>

        {error && (
          <div className="mt-4 rounded-xl px-4 py-2.5 text-[13px] font-medium"
            style={{ background: 'rgba(255,80,80,0.10)', color: '#ff6b6b', border: '1px solid rgba(255,80,80,0.20)' }}>
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {!showBuySub ? (
            /* ── Main 3 roles ── */
            <motion.div
              key="main"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-[750px]"
            >
              {MAIN_ROLES.map((r, i) => {
                const active = r.hasSub ? isBuyActive : isActive(r.value);
                const isLoading = loading === r.value;
                return (
                  <motion.button
                    key={r.value}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    onClick={() => handleMainClick(r)}
                    disabled={isLoading}
                    className="glass rounded-2xl text-center cursor-pointer flex flex-col items-center transition-all"
                    style={{
                      padding: '40px 24px 36px', minHeight: 240,
                      border: active ? '1.5px solid var(--glow)' : '1px solid var(--glass-border)',
                      boxShadow: active ? '0 0 24px rgba(0,180,216,0.18)' : 'none',
                    }}
                  >
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5"
                      style={{
                        background: active ? 'rgba(0,180,216,0.15)' : 'rgba(0,180,216,0.06)',
                        border: `1px solid ${active ? 'rgba(0,180,216,0.35)' : 'rgba(0,180,216,0.12)'}`,
                        color: active ? 'var(--ray)' : 'var(--glow)',
                      }}>
                      {r.icon}
                    </div>
                    <span className="font-display font-semibold text-[16px]" style={{ color: 'var(--text-bright)' }}>
                      {r.label}
                    </span>
                    {active && (
                      <span className="mt-2 text-[8px] font-bold uppercase tracking-wider rounded-full px-2.5 py-[2px]"
                        style={{ background: 'rgba(0,180,216,0.12)', color: 'var(--glow)', border: '1px solid rgba(0,180,216,0.25)' }}>
                        Active
                      </span>
                    )}
                    {isLoading && <span className="mt-2 text-[10px]" style={{ color: 'var(--text-abyss)' }}>Setting...</span>}
                    <p className="text-[11px] mt-3 leading-relaxed" style={{ color: 'var(--text-abyss)' }}>{r.desc}</p>
                  </motion.button>
                );
              })}
            </motion.div>
          ) : (
            /* ── Buy Side sub-roles ── */
            <motion.div
              key="sub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 w-full max-w-[750px]"
            >
              <button
                onClick={() => setShowBuySub(false)}
                className="flex items-center gap-2 mb-5 text-[12px] pressable"
                style={{ color: 'var(--glow)' }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back to roles
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {BUY_SUB_ROLES.map((r, i) => {
                  const active = isActive(r.value);
                  const isLoading = loading === r.value;
                  return (
                    <motion.button
                      key={r.value}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => handleSelect(r.value)}
                      disabled={isLoading}
                      className="glass rounded-2xl text-center cursor-pointer flex flex-col items-center transition-all"
                      style={{
                        padding: '36px 24px 32px', minHeight: 220,
                        border: active ? '1.5px solid var(--glow)' : '1px solid var(--glass-border)',
                        boxShadow: active ? '0 0 24px rgba(0,180,216,0.18)' : 'none',
                      }}
                    >
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                        style={{
                          background: active ? 'rgba(0,180,216,0.15)' : 'rgba(0,180,216,0.06)',
                          border: `1px solid ${active ? 'rgba(0,180,216,0.35)' : 'rgba(0,180,216,0.12)'}`,
                          color: active ? 'var(--ray)' : 'var(--glow)',
                        }}>
                        {r.icon}
                      </div>
                      <span className="font-display font-semibold text-[15px]" style={{ color: 'var(--text-bright)' }}>
                        {r.label}
                      </span>
                      {active && (
                        <span className="mt-2 text-[8px] font-bold uppercase tracking-wider rounded-full px-2.5 py-[2px]"
                          style={{ background: 'rgba(0,180,216,0.12)', color: 'var(--glow)', border: '1px solid rgba(0,180,216,0.25)' }}>
                          Active
                        </span>
                      )}
                      {isLoading && <span className="mt-2 text-[10px]" style={{ color: 'var(--text-abyss)' }}>Setting...</span>}
                      <p className="text-[11px] mt-3 leading-relaxed" style={{ color: 'var(--text-abyss)' }}>{r.desc}</p>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
