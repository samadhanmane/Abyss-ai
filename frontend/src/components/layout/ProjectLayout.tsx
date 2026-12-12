import { useState, useCallback, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import NavSidebar from './NavSidebar';
import TopBar from './TopBar';
import { useAnalysisStore } from '@/store/analysisStore';
import { PageLoading } from '@/components/ui/PageLoader';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Q&A',
  '/planning': 'Planning',
  '/requests': 'Requests',
  '/dataroom': 'Data Room',
  '/finance': 'Finance',
  '/audit': 'Audit',
  '/upload': 'Upload',
  '/activity': 'Activity',
  '/team': 'Team',
};

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const toggleMobileNav = useCallback(() => setMobileNavOpen(v => !v), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
  const location = useLocation();
  const navigate = useNavigate();
  const currentProject = useAnalysisStore((s) => s.currentProject);
  const restoreProject = useAnalysisStore((s) => s.restoreProject);
  const [restoring, setRestoring] = useState(() => !currentProject);
  const pageTitle = PAGE_TITLES[location.pathname] || 'Analysis';

  useEffect(() => {
    if (currentProject) {
      setRestoring(false);
      return;
    }
    let cancelled = false;
    setRestoring(true);
    restoreProject().then((p) => {
      if (cancelled) return;
      setRestoring(false);
      if (!p) navigate('/projects', { replace: true });
    });
    return () => { cancelled = true; };
  }, [currentProject, restoreProject, navigate]);

  if (restoring || !currentProject) {
    return (
      <div className="min-h-screen relative flex items-center justify-center" style={{ zIndex: 1 }}>
        <PageLoading text="Loading project..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen relative" style={{ position: 'relative', zIndex: 1 }}>
      <NavSidebar mobileOpen={mobileNavOpen} onClose={closeMobileNav} />
      <div className="relative z-10 ml-0 lg:ml-[220px]">
        <TopBar onMenuToggle={toggleMobileNav} pageTitle={pageTitle} />
        <main className="px-3 py-4 md:px-7 md:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
