import { useState, useCallback } from 'react';
import { useAuthStore, useAnalysisStore } from '@/store/analysisStore';
import { useNavigate } from 'react-router-dom';

interface Props {
  className?: string;
  chatRef?: React.RefObject<HTMLDivElement | null>;
}

export default function TopBar({ className = '', chatRef }: Props) {
  const { user, logout } = useAuthStore();
  const stats = useAnalysisStore((s) => s.stats);
  const messages = useAnalysisStore((s) => s.messages);
  const navigate = useNavigate();
  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'DA';

  // Theme toggle
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (document.documentElement.getAttribute('data-theme') as 'light') || 'dark';
  });

  const toggleTheme = useCallback(() => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    localStorage.setItem('aidd_theme', next);
  }, [theme]);

  // PDF export
  const [exporting, setExporting] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleExport = useCallback(async () => {
    if (messages.length === 0) return;
    setExporting(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      let y = 20;

      doc.setFontSize(18);
      doc.setTextColor(10, 37, 53);
      doc.text('ABYSS - AI Due Diligence Report', 14, y);
      y += 10;

      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(`Exported: ${new Date().toLocaleString()} | Role: ${user?.role?.replace(/_/g, ' ')}`, 14, y);
      y += 10;

      doc.setDrawColor(0, 180, 216);
      doc.line(14, y, pageW - 14, y);
      y += 8;

      for (const msg of messages) {
        // Check if we need a new page
        if (y > 270) { doc.addPage(); y = 20; }

        const isUser = msg.role === 'user';
        doc.setFontSize(10);
        doc.setTextColor(isUser ? 0 : 0, isUser ? 119 : 77, isUser ? 168 : 150);
        doc.setFont('helvetica', 'bold');
        doc.text(isUser ? 'Q:' : 'A:', 14, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(30);
        const lines = doc.splitTextToSize(msg.text, pageW - 32);
        for (const line of lines) {
          if (y > 280) { doc.addPage(); y = 20; }
          doc.text(line, 22, y);
          y += 5;
        }

        // Show structured findings if present
        if (msg.graphData) {
          const sa = msg.graphData;
          if (sa.findings && sa.findings.length > 0) {
            y += 2;
            doc.setFontSize(9);
            doc.setTextColor(0, 119, 168);
            doc.setFont('helvetica', 'bold');
            if (y > 275) { doc.addPage(); y = 20; }
            doc.text('Findings:', 22, y);
            y += 5;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(50);
            for (const f of sa.findings.slice(0, 8)) {
              if (y > 280) { doc.addPage(); y = 20; }
              const fLine = `[${(f.severity || '').toUpperCase()}] ${f.title}: ${f.description || ''}`;
              const fLines = doc.splitTextToSize(fLine, pageW - 36);
              for (const fl of fLines) {
                doc.text(fl, 26, y);
                y += 4.5;
              }
            }
          }
          if (sa.red_flags && sa.red_flags.length > 0) {
            y += 2;
            doc.setFontSize(9);
            doc.setTextColor(200, 60, 60);
            doc.setFont('helvetica', 'bold');
            if (y > 275) { doc.addPage(); y = 20; }
            doc.text('Red Flags:', 22, y);
            y += 5;
            doc.setFont('helvetica', 'normal');
            for (const rf of sa.red_flags.slice(0, 5)) {
              if (y > 280) { doc.addPage(); y = 20; }
              doc.text(`- ${rf.title}: ${rf.description || ''}`, 26, y);
              y += 4.5;
            }
          }
        }

        y += 6;
      }

      // Footer
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text(`ABYSS AI DD | Page ${i}/${pageCount}`, pageW / 2, 290, { align: 'center' });
      }

      doc.save(`abyss-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (e) {
      console.error('PDF export failed:', e);
    } finally {
      setExporting(false);
    }
  }, [messages, user]);

  return (
    <header
      className={`glass-deep sticky top-0 z-30 h-14 px-6 flex items-center justify-between ${className}`}
      style={{ borderBottom: '1px solid var(--glass-border-soft)' }}
    >
      <div className="flex items-center gap-3">
        <span
          className="font-display font-medium text-base text-doc-text"
          style={{ fontFamily: 'DM Sans', fontWeight: 400, color: 'var(--text-bright)' }}
        >
          Analysis
        </span>
        {stats && (
          <span className="text-[11px] text-doc-text-muted">
            {stats.documents} docs · {stats.chunks} chunks · {stats.queries} queries
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="glass pressable rounded-full w-9 h-9 flex items-center justify-center hover:bg-[rgba(0,180,216,0.10)]"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-mid)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-mid)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
            </svg>
          )}
        </button>

        <button
          type="button"
          className="glass pressable rounded-full px-5 py-[7px] text-xs font-medium text-doc-text-secondary hover:bg-[rgba(0,180,216,0.10)]"
          onClick={() => navigate('/role')}
        >
          {user?.role?.replace(/_/g, ' ')}
        </button>

        {/* PDF Export */}
        <button
          type="button"
          className="glass pressable rounded-full px-5 py-[7px] text-xs font-medium text-doc-text-secondary hover:bg-[rgba(0,180,216,0.10)]"
          onClick={handleExport}
          disabled={exporting || messages.length === 0}
          style={{ opacity: messages.length === 0 ? 0.4 : 1 }}
        >
          {exporting ? 'Exporting...' : 'Export PDF'}
        </button>

        <div className="relative">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-[13px] font-medium cursor-pointer"
            style={{
              background: 'rgba(0,180,216,0.14)',
              border: '1px solid rgba(0,180,216,0.25)',
              color: 'var(--glow)',
            }}
            onClick={() => setShowLogoutConfirm(v => !v)}
            title="Logout"
          >
            {initials}
          </div>
          {showLogoutConfirm && (
            <div className="absolute right-0 top-11 z-50 glass-deep rounded-xl p-3 w-[180px]"
              style={{ border: '1px solid var(--glass-border)', boxShadow: 'var(--shadow-lift)' }}>
              <p className="text-[12px] mb-2" style={{ color: 'var(--text-mid)' }}>Sign out?</p>
              <div className="flex gap-2">
                <button onClick={() => { logout(); setShowLogoutConfirm(false); }}
                  className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                  style={{ background: 'rgba(255,80,80,0.15)', border: '1px solid rgba(255,80,80,0.25)', color: '#ff6b6b' }}>
                  Sign out
                </button>
                <button onClick={() => setShowLogoutConfirm(false)}
                  className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                  style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid var(--glass-border)', color: 'var(--text-mid)' }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
