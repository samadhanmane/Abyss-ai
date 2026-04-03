import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAnalysisStore } from '@/store/analysisStore';
import { apiGetMyRole } from '@/api/client';
import AbyssLogo from '@/components/ui/AbyssLogo';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', feature: 'dashboard',
    icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg> },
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

export default function NavSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const project = useAnalysisStore(s => s.currentProject);
  const [features, setFeatures] = useState<string[]>([]);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (project) {
      apiGetMyRole(project.id)
        .then(r => { setRole(r.role); setFeatures(r.features || []); })
        .catch(() => setFeatures(['dashboard', 'requests', 'dataroom', 'upload', 'audit', 'team']));
    }
  }, [project?.id]);

  const visibleItems = NAV_ITEMS.filter(item => features.length === 0 || features.includes(item.feature));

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
