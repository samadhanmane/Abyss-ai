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
  const currentProject = useAnalysisStore((s) => s.currentProject);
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
      const margin = 14;
      const textW = pageW - margin * 2;
      let y = 20;

      const checkPage = (needed: number = 12) => {
        if (y > 280 - needed) { doc.addPage(); y = 20; }
      };

      // ── Cover / Header ──
      doc.setFontSize(22);
      doc.setTextColor(10, 37, 53);
      doc.text('ABYSS', margin, y);
      doc.setFontSize(11);
      doc.setTextColor(100);
      doc.text('AI Due Diligence Report', margin + 40, y);
      y += 10;

      doc.setDrawColor(0, 180, 216);
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageW - margin, y);
      y += 8;

      // Project info
      doc.setFontSize(9);
      doc.setTextColor(60);
      const projectName = currentProject?.name || 'Untitled Project';
      const companyName = currentProject?.company_name || '';
      const industry = currentProject?.industry || '';
      doc.text(`Project: ${projectName}${companyName ? ` | Company: ${companyName}` : ''}${industry ? ` | Industry: ${industry}` : ''}`, margin, y);
      y += 5;
      doc.text(`Analyst Role: ${(user?.role || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}  |  Exported: ${new Date().toLocaleString()}`, margin, y);
      y += 5;
      doc.text(`Documents: ${stats?.documents ?? 0}  |  Chunks: ${stats?.chunks ?? 0}  |  Queries: ${messages.filter(m => m.role === 'user').length}`, margin, y);
      y += 8;

      doc.setDrawColor(200);
      doc.setLineWidth(0.2);
      doc.line(margin, y, pageW - margin, y);
      y += 6;

      // ── Table of Contents ──
      const questions = messages.filter(m => m.role === 'user');
      if (questions.length > 1) {
        doc.setFontSize(11);
        doc.setTextColor(10, 37, 53);
        doc.setFont('helvetica', 'bold');
        doc.text('Table of Contents', margin, y);
        y += 6;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(80);
        questions.forEach((q, i) => {
          checkPage(5);
          doc.text(`${i + 1}. ${q.text.slice(0, 80)}${q.text.length > 80 ? '...' : ''}`, margin + 2, y);
          y += 4.5;
        });
        y += 6;
        doc.line(margin, y, pageW - margin, y);
        y += 8;
      }

      // ── Q&A Content ──
      let qNum = 0;
      for (const msg of messages) {
        const isUser = msg.role === 'user';

        if (isUser) {
          qNum++;
          checkPage(15);
          y += 3;
          doc.setFillColor(0, 180, 216);
          doc.rect(margin, y - 3.5, 2, 5, 'F');
          doc.setFontSize(10);
          doc.setTextColor(10, 37, 53);
          doc.setFont('helvetica', 'bold');
          doc.text(`Q${qNum}: ${msg.text}`, margin + 5, y);
          y += 7;
          doc.setFont('helvetica', 'normal');
          continue;
        }

        // Answer text
        doc.setFontSize(9.5);
        doc.setTextColor(40);
        const lines = doc.splitTextToSize(msg.text, textW - 8);
        for (const line of lines) {
          checkPage();
          doc.text(line, margin + 4, y);
          y += 4.5;
        }

        // Structured data
        const sa = msg.graphData as Record<string, unknown> | undefined;
        if (sa) {
          // Metrics
          const metrics = sa.metrics as Array<{ label: string; value: string }> | undefined;
          if (metrics && metrics.length > 0) {
            y += 2;
            checkPage(8);
            doc.setFontSize(8.5);
            doc.setTextColor(0, 119, 168);
            doc.setFont('helvetica', 'bold');
            doc.text('Key Metrics:', margin + 4, y);
            y += 4;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(50);
            for (const m of metrics.slice(0, 6)) {
              checkPage();
              doc.text(`• ${m.label}: ${m.value}`, margin + 8, y);
              y += 4;
            }
          }

          // Confidence
          const conf = sa.confidence as number | undefined;
          if (conf != null && conf > 0) {
            checkPage(8);
            doc.setFontSize(8.5);
            doc.setTextColor(0, 119, 168);
            doc.text(`Confidence: ${conf}%`, margin + 4, y);
            // Draw mini bar
            doc.setFillColor(220, 230, 240);
            doc.rect(margin + 40, y - 2.5, 40, 3, 'F');
            doc.setFillColor(0, 180, 216);
            doc.rect(margin + 40, y - 2.5, 40 * conf / 100, 3, 'F');
            y += 5;
          }

          // Findings
          const findings = sa.findings as Array<{ severity: string; title: string; description: string }> | undefined;
          if (findings && findings.length > 0) {
            y += 2;
            checkPage(8);
            doc.setFontSize(8.5);
            doc.setTextColor(0, 119, 168);
            doc.setFont('helvetica', 'bold');
            doc.text(`Findings (${findings.length}):`, margin + 4, y);
            y += 4.5;
            doc.setFont('helvetica', 'normal');
            for (const f of findings.slice(0, 10)) {
              checkPage(8);
              const sev = (f.severity || 'info').toUpperCase();
              const sevColor: Record<string, [number, number, number]> = {
                CRITICAL: [200, 30, 30], HIGH: [200, 80, 30], MEDIUM: [180, 140, 0], LOW: [0, 119, 168], INFO: [100, 100, 100]
              };
              const [r, g, b] = sevColor[sev] || sevColor.INFO;
              doc.setTextColor(r, g, b);
              doc.setFont('helvetica', 'bold');
              doc.text(`[${sev}]`, margin + 8, y);
              doc.setFont('helvetica', 'normal');
              doc.setTextColor(40);
              doc.text(` ${f.title}`, margin + 8 + doc.getTextWidth(`[${sev}] `), y);
              y += 4;
              if (f.description) {
                const descLines = doc.splitTextToSize(f.description, textW - 20);
                doc.setTextColor(80);
                for (const dl of descLines) {
                  checkPage();
                  doc.text(dl, margin + 12, y);
                  y += 3.8;
                }
              }
              y += 1;
            }
          }

          // Red flags
          const redFlags = sa.red_flags as Array<{ title: string; description: string }> | undefined;
          if (redFlags && redFlags.length > 0) {
            y += 2;
            checkPage(8);
            doc.setFontSize(8.5);
            doc.setTextColor(200, 60, 60);
            doc.setFont('helvetica', 'bold');
            doc.text(`Red Flags (${redFlags.length}):`, margin + 4, y);
            y += 4.5;
            doc.setFont('helvetica', 'normal');
            for (const rf of redFlags.slice(0, 6)) {
              checkPage();
              doc.setTextColor(180, 50, 50);
              doc.text(`⚑ ${rf.title}`, margin + 8, y);
              y += 4;
              if (rf.description) {
                doc.setTextColor(80);
                const rfLines = doc.splitTextToSize(rf.description, textW - 20);
                for (const rl of rfLines) {
                  checkPage();
                  doc.text(rl, margin + 12, y);
                  y += 3.8;
                }
              }
            }
          }

          // Recommendations
          const recs = sa.recommendations as string[] | undefined;
          if (recs && recs.length > 0) {
            y += 2;
            checkPage(8);
            doc.setFontSize(8.5);
            doc.setTextColor(0, 119, 168);
            doc.setFont('helvetica', 'bold');
            doc.text('Recommendations:', margin + 4, y);
            y += 4.5;
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(50);
            for (const r of recs.slice(0, 5)) {
              checkPage();
              doc.text(`→ ${r}`, margin + 8, y);
              y += 4;
            }
          }
        }

        y += 4;
        checkPage(3);
        doc.setDrawColor(220);
        doc.setLineWidth(0.15);
        doc.line(margin + 4, y, pageW - margin - 4, y);
        y += 6;
      }

      // ── Footer on all pages ──
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(160);
        doc.text(`ABYSS AI DD  •  ${projectName}  •  Page ${i}/${pageCount}`, pageW / 2, 290, { align: 'center' });
      }

      doc.save(`abyss-${projectName.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (e) {
      console.error('PDF export failed:', e);
    } finally {
      setExporting(false);
    }
  }, [messages, user, currentProject, stats]);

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
