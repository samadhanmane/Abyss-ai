import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import { apiGetMyRole } from '@/api/client';
import AbyssLogo from '@/components/ui/AbyssLogo';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Q&A', feature: 'dashboard',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { path: '/planning', label: 'Planning', feature: 'analysis',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { path: '/requests', label: 'Requests', feature: 'requests',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10"/><path d="M16 17l2 2 4-4"/></svg> },
  { path: '/dataroom', label: 'Data Room', feature: 'dataroom',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { path: '/audit', label: 'Audit', feature: 'audit',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
  { path: '/upload', label: 'Upload', feature: 'upload',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg> },
  { path: '/activity', label: 'Activity Log', feature: 'audit',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="10"/></svg> },
  { path: '/team', label: 'Team', feature: 'team',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg> },
];

const PERSPECTIVE_LABELS: Record<string, string> = {
  vc_analyst: 'VC Analyst',
  forensic_accountant: 'Forensic Accountant',
  investment_banker: 'Investment Banker',
  tech_lead: 'Tech Lead',
  corp_lawyer: 'Corporate Lawyer',
  ops_expert: 'Ops Expert',
  strategy_consultant: 'Strategy Consultant',
  tax_strategist: 'Tax Strategist',
};

export default function NavSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const project = useAnalysisStore(s => s.currentProject);
  const { user, updatePerspective } = useAuthStore();
  const [features, setFeatures] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);
  const [showPerspectiveMenu, setShowPerspectiveMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (project) {
      apiGetMyRole(project.id)
        .then(r => { setRole(r.role); setFeatures(r.features || []); })
        .catch(() => setFeatures(['dashboard', 'requests', 'dataroom', 'upload', 'audit', 'team']));
    }
  }, [project?.id]);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowPerspectiveMenu(false);
      }
    };
    if (showPerspectiveMenu) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPerspectiveMenu]);

  const visibleItems = NAV_ITEMS.filter(item => features.length === 0 || features.includes(item.feature));

  const perspectiveLabel = user?.perspective ? PERSPECTIVE_LABELS[user.perspective] || user.perspective : 'Set perspective';

  return (
    <aside
      className="fixed left-0 top-0 h-full z-20 hidden lg:flex flex-col"
      style={{ width: 220, background: 'var(--glass-bg)', borderRight: '1px solid var(--glass-border)' }}
    >
      <div className="px-5 pt-5 pb-2 cursor-pointer" onClick={() => navigate('/projects')}>
        <AbyssLogo size="sm" />
      </div>

      {project && (
        <div className="px-5 pb-2">
          <p className="text-[11px] truncate" style={{ color: 'var(--text-mid)' }}>{project.name}</p>
          <p className="text-[9px] truncate" style={{ color: 'var(--text-abyss)' }}>
            {project.company_name || ''}{role ? ` · ${role.replace(/_/g, ' ')}` : ''}
          </p>
        </div>
      )}

      <nav className="flex-1 px-3 space-y-1 mt-2">
        {visibleItems.map(item => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all"
              style={{
                background: isActive ? 'rgba(0,180,216,0.10)' : 'transparent',
                border: isActive ? '1px solid rgba(0,180,216,0.20)' : '1px solid transparent',
                color: isActive ? 'var(--glow)' : 'var(--text-abyss)',
              }}
            >
              <span style={{ opacity: isActive ? 1 : 0.6 }}>{item.icon}</span>
              <span className="text-[12px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-3 pb-2 relative" ref={menuRef}>
        {/* Perspective selector */}
        <button
          onClick={() => setShowPerspectiveMenu(!showPerspectiveMenu)}
          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] transition-colors hover:bg-[rgba(0,180,216,0.06)]"
          style={{ color: 'var(--glow)', border: '1px solid var(--glass-border)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          <span className="flex-1 text-left truncate">{perspectiveLabel}</span>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 9l6 6 6-6"/>
          </svg>
        </button>

        {showPerspectiveMenu && (
          <div
            className="absolute bottom-full left-3 right-3 mb-1 rounded-xl overflow-hidden"
            style={{
              background: 'var(--glass-deep)',
              border: '1px solid var(--glass-border)',
              boxShadow: '0 -8px 32px rgba(0,0,0,0.4)',
              maxHeight: 300,
              overflowY: 'auto',
            }}
          >
            {Object.entries(PERSPECTIVE_LABELS).map(([value, label]) => {
              const isActive = user?.perspective === value;
              return (
                <button
                  key={value}
                  onClick={async () => {
                    await updatePerspective(value);
                    setShowPerspectiveMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 text-[11px] transition-colors hover:bg-[rgba(0,180,216,0.08)] flex items-center gap-2"
                  style={{ color: isActive ? 'var(--glow)' : 'var(--text-mid)' }}
                >
                  {isActive && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                  <span className={isActive ? '' : 'ml-[18px]'}>{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="px-3 pb-5">
        <button
          onClick={() => navigate('/projects')}
          className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] transition-colors"
          style={{ color: 'var(--text-abyss)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          All Projects
        </button>
      </div>
    </aside>
  );
}
