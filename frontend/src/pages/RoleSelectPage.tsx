import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/analysisStore';

const ROLES = [
  { value: 'vc_analyst', label: 'VC Analyst', icon: '📊', desc: 'Valuation, market size, unit economics, founder risk' },
  { value: 'forensic_accountant', label: 'Forensic Accountant', icon: '🔍', desc: 'Financial irregularities, fraud, earnings management' },
  { value: 'investment_banker', label: 'Investment Banker', icon: '🏦', desc: 'Deal structure, comparable analysis, synergies' },
  { value: 'tech_lead', label: 'Tech Lead', icon: '⚙️', desc: 'Architecture, security, tech debt, IP risks' },
  { value: 'corp_lawyer', label: 'Corp Lawyer', icon: '⚖️', desc: 'Contracts, compliance, litigation, change-of-control' },
  { value: 'ops_expert', label: 'Ops Expert', icon: '🏭', desc: 'Supply chain, processes, scalability, integration' },
  { value: 'strategy_consultant', label: 'Strategy Consultant', icon: '🎯', desc: 'Market positioning, competitive dynamics, growth' },
];

export default function RoleSelectPage() {
  const navigate = useNavigate();
  const { user, updateRole } = useAuthStore();
  const [error, setError] = useState('');

  const handleSelect = async (role: string) => {
    try {
      await updateRole(role);
      navigate('/projects');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set role');
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Floating orbs */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute rounded-full float-anim" style={{ width: 380, height: 380, top: -100, left: -120, background: 'radial-gradient(circle, rgba(164,22,26,0.08), transparent 70%)', filter: 'blur(48px)', animationDuration: '3.2s' }} />
        <div className="absolute rounded-full float-anim-slow" style={{ width: 300, height: 300, bottom: -80, right: -80, background: 'radial-gradient(circle, rgba(164,22,26,0.04), transparent 70%)', filter: 'blur(40px)', animationDelay: '1.2s' }} />
      </div>

      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <span className="font-display font-semibold text-xl" style={{ color: '#E8ECF0', letterSpacing: '0.12em' }}>
          ABYSS
        </span>
        <span className="text-sm text-doc-text-secondary">
          {user?.name}
        </span>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pt-16">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-semibold text-[28px] text-doc-text text-center"
          style={{ letterSpacing: '-0.02em' }}
        >
          Choose your analysis role
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-2 text-doc-text-secondary text-[15px] text-center max-w-md"
        >
          This configures the AI's analytical perspective and priority areas for your due diligence queries.
        </motion.p>

        {error && (
          <div className="mt-4 rounded-xl px-4 py-2.5 text-[13px] font-medium"
            style={{ background: 'rgba(229,115,115,0.12)', color: '#ba181b', border: '1px solid rgba(229,115,115,0.25)' }}>
            {error}
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 w-full max-w-[900px]">
          {ROLES.map((r, i) => (
            <motion.button
              key={r.value}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
              onClick={() => handleSelect(r.value)}
              className={`glass floaty rounded-[20px] p-5 text-left cursor-pointer ${user?.role === r.value ? 'ring-2 ring-doc-teal' : ''}`}
            >
              <div className="text-[28px] mb-3">{r.icon}</div>
              <div className="font-display font-semibold text-[14px] text-doc-text">{r.label}</div>
              <div className="text-[12px] text-doc-text-muted mt-1 leading-relaxed">{r.desc}</div>
            </motion.button>
          ))}
        </div>
      </main>
    </div>
  );
}
