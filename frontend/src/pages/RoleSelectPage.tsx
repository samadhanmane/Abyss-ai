import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';

const ICON = (d: string) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
);

const ROLE_GROUPS = [
  {
    title: 'Core Roles',
    roles: [
      { value: 'admin', label: 'Admin', desc: 'Full access — manage project, users, and all workstreams', icon: ICON('M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5') },
      { value: 'buy_side_legal', label: 'Buy Side — Legal', desc: 'Contracts, litigation, IP, regulatory compliance, corporate governance', icon: ICON('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z') },
      { value: 'buy_side_tax', label: 'Buy Side — Tax', desc: 'Tax structure, transfer pricing, VAT, R&D credits, cross-border exposure', icon: ICON('M4 7h16M4 12h16M4 17h10') },
      { value: 'buy_side_commercial', label: 'Buy Side — Commercial', desc: 'Revenue quality, EBITDA, working capital, cash flow, financial projections', icon: ICON('M18 20V10M12 20V4M6 20v-6') },
      { value: 'sell_side', label: 'Sell Side', desc: 'Upload documents, respond to requests, track request list status', icon: ICON('M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z') },
    ],
  },
  {
    title: 'Specialist Perspectives',
    roles: [
      { value: 'vc_analyst', label: 'VC Analyst', desc: 'Valuation, market size, unit economics, cap table', icon: ICON('M22 12h-4l-3 9L9 3l-3 9H2') },
      { value: 'forensic_accountant', label: 'Forensic Accountant', desc: 'Fraud detection, earnings management, irregularities', icon: ICON('M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z') },
      { value: 'investment_banker', label: 'Investment Banker', desc: 'Deal structure, comparables, synergies', icon: ICON('M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6') },
      { value: 'tech_lead', label: 'Tech Lead', desc: 'Architecture, security, tech debt, IP', icon: ICON('M16 18l6-6-6-6M8 6l-6 6 6 6') },
      { value: 'corp_lawyer', label: 'Corp Lawyer', desc: 'Contracts, compliance, litigation', icon: ICON('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z') },
      { value: 'strategy_consultant', label: 'Strategy', desc: 'Market positioning, competitive dynamics', icon: ICON('M12 2a10 10 0 100 20 10 10 0 000-20z') },
      { value: 'tax_strategist', label: 'Tax Strategist', desc: 'Tax structure, transfer pricing', icon: ICON('M9 11l3 3L22 4') },
    ],
  },
];

export default function RoleSelectPage() {
  const navigate = useNavigate();
  const { user, updateRole } = useAuthStore();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState('');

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
          Select your perspective
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-2 text-[13px] text-center max-w-md"
          style={{ color: 'var(--text-abyss)' }}
        >
          Each role shapes how the AI analyzes documents — different priorities, different red flags.
        </motion.p>

        {error && (
          <div className="mt-4 rounded-xl px-4 py-2.5 text-[13px] font-medium"
            style={{ background: 'rgba(255,80,80,0.10)', color: '#ff6b6b', border: '1px solid rgba(255,80,80,0.20)' }}>
            {error}
          </div>
        )}

        {ROLE_GROUPS.map((group) => (
          <div key={group.title} className="mt-8 w-full max-w-[920px]">
            <p className="text-[10px] uppercase tracking-[0.14em] mb-3 text-center" style={{ color: 'var(--text-abyss)' }}>
              {group.title}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {group.roles.map((r, i) => {
                const isActive = user?.role === r.value;
                const isLoading = loading === r.value;
                return (
                  <motion.button
                    key={r.value}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.25 }}
                    onClick={() => handleSelect(r.value)}
                    disabled={isLoading}
                    className="glass rounded-2xl text-center cursor-pointer flex flex-col items-center transition-all"
                    style={{
                      padding: '28px 14px 24px',
                      minHeight: 180,
                      border: isActive ? '1.5px solid var(--glow)' : '1px solid var(--glass-border)',
                      boxShadow: isActive ? '0 0 20px rgba(0,180,216,0.15)' : 'none',
                    }}
                  >
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                      style={{
                        background: isActive ? 'rgba(0,180,216,0.15)' : 'rgba(0,180,216,0.06)',
                        border: `1px solid ${isActive ? 'rgba(0,180,216,0.35)' : 'rgba(0,180,216,0.12)'}`,
                        color: isActive ? 'var(--ray)' : 'var(--glow)',
                      }}>
                      {r.icon}
                    </div>
                    <span className="font-display font-semibold text-[12px]" style={{ color: 'var(--text-bright)' }}>
                      {r.label}
                    </span>
                    {isActive && (
                      <span className="mt-1 text-[7px] font-bold uppercase tracking-wider rounded-full px-2 py-[1px]"
                        style={{ background: 'rgba(0,180,216,0.12)', color: 'var(--glow)', border: '1px solid rgba(0,180,216,0.25)' }}>
                        Active
                      </span>
                    )}
                    {isLoading && <span className="mt-1 text-[9px]" style={{ color: 'var(--text-abyss)' }}>Setting...</span>}
                    <p className="text-[9px] mt-2 leading-relaxed" style={{ color: 'var(--text-abyss)' }}>{r.desc}</p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}
