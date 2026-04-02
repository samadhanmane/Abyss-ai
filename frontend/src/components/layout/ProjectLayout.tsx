import NavSidebar from './NavSidebar';
import TopBar from './TopBar';

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen relative" style={{ position: 'relative', zIndex: 1 }}>
      <NavSidebar />
      <div className="relative z-10 ml-0 lg:ml-[220px]">
        <TopBar />
        <main className="p-3 md:p-7">
          {children}
        </main>
      </div>
    </div>
  );
}
