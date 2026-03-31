import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/analysisStore';
import AbyssLogo from '@/components/ui/AbyssLogo';

const ROLES = [
  {
    value: 'vc_analyst', label: 'VC Analyst',
    desc: 'Valuation, market size, unit economics, founder risk, cap table',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 20V10M12 20V4M6 20v-6"/>
      </svg>
    ),
  },
  {
    value: 'forensic_accountant', label: 'Forensic Accountant',
    desc: 'Financial irregularities, fraud detection, earnings management',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/>
      </svg>
    ),
  },
  {
    value: 'investment_banker', label: 'Investment Banker',
    desc: 'Deal structure, comparable analysis, synergies, transaction risks',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
      </svg>
    ),
  },
  {
    value: 'tech_lead', label: 'Tech Lead',
    desc: 'Architecture, security, tech debt, IP risks, infrastructure',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
  },
  {
    value: 'corp_lawyer', label: 'Corp Lawyer',
    desc: 'Contracts, compliance, litigation, change-of-control clauses',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    ),
  },
  {
    value: 'ops_expert', label: 'Ops Expert',
    desc: 'Supply chain, processes, scalability, key person dependencies',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
      </svg>
    ),
  },
  {
    value: 'strategy_consultant', label: 'Strategy Consultant',
    desc: 'Market positioning, competitive dynamics, growth strategy',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 000 20 14.5 14.5 0 000-20"/><path d="M2 12h20"/>
      </svg>
    ),
  },
  {
    value: 'tax_strategist', label: 'Tax Strategist',
    desc: 'Tax structure, transfer pricing, cross-border exposure, R&D credits',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h16M4 12h16M4 17h10"/><path d="M16 17l2 2 4-4"/>
      </svg>
    ),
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
        <span className="text-sm" style={{ color: 'var(--text-mid)' }}>
          {user?.name}
        </span>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-12 pb-12">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-semibold text-[26px] md:text-[32px] text-center"
          style={{ color: 'var(--text-bright)', letterSpacing: '-0.02em' }}
        >
          Select your perspective
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-2 text-[14px] text-center max-w-lg"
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

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-[860px]">
          {ROLES.map((r, i) => {
            const isActive = user?.role === r.value;
            const isLoading = loading === r.value;
            return (
              <motion.button
                key={r.value}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                onClick={() => handleSelect(r.value)}
                disabled={isLoading}
                className="glass rounded-2xl text-left cursor-pointer group transition-all"
                style={{
                  padding: '20px 22px',
                  border: isActive ? '1.5px solid var(--glow)' : '1px solid var(--glass-border)',
                  boxShadow: isActive ? '0 0 20px rgba(0,180,216,0.15)' : 'none',
                }}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div
                    className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{
                      background: isActive ? 'rgba(0,180,216,0.18)' : 'rgba(0,180,216,0.08)',
                      border: `1px solid ${isActive ? 'rgba(0,180,216,0.35)' : 'rgba(0,180,216,0.14)'}`,
                      color: isActive ? 'var(--ray)' : 'var(--glow)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {r.icon}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-semibold text-[13px]" style={{ color: 'var(--text-bright)' }}>
                        {r.label}
                      </span>
                      {isActive && (
                        <span className="text-[8px] font-bold uppercase tracking-wider rounded-full px-2 py-[2px]"
                          style={{ background: 'rgba(0,180,216,0.15)', color: 'var(--glow)', border: '1px solid rgba(0,180,216,0.25)' }}>
                          Active
                        </span>
                      )}
                      {isLoading && (
                        <span className="text-[9px]" style={{ color: 'var(--text-abyss)' }}>Setting...</span>
                      )}
                    </div>
                    <p className="text-[11px] mt-1 leading-relaxed" style={{ color: 'var(--text-abyss)' }}>
                      {r.desc}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
