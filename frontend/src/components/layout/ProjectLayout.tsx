import { useState, useCallback } from 'react';
import NavSidebar from './NavSidebar';
import TopBar from './TopBar';

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const toggleMobileNav = useCallback(() => setMobileNavOpen(v => !v), []);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  return (
    <div className="min-h-screen relative" style={{ position: 'relative', zIndex: 1 }}>
      <NavSidebar mobileOpen={mobileNavOpen} onClose={closeMobileNav} />
      <div className="relative z-10 ml-0 lg:ml-[220px]">
        <TopBar onMenuToggle={toggleMobileNav} />
        <main className="px-3 py-4 md:px-7 md:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
