import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import UploadZone from '@/components/upload/UploadZone';
import FileCard from '@/components/upload/FileCard';
import LinkInput from '@/components/upload/LinkInput';
import FAB from '@/components/ui/FAB';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';

const FORMAT_PILLS = ['PDF', 'DOCX', 'XLSX', 'CSV', 'TXT', 'Images'];

export default function UploadPage() {
  const navigate = useNavigate();
  const files = useAnalysisStore((s) => s.files);
  const removeFile = useAnalysisStore((s) => s.removeFile);
  const currentProject = useAnalysisStore((s) => s.currentProject);
  const { user, logout } = useAuthStore();

  // If no project selected, redirect to projects page
  useEffect(() => {
    if (!currentProject) navigate('/projects');
  }, [currentProject, navigate]);

  if (!currentProject) return null;

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Floating orbs */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute rounded-full float-anim" style={{ width: 380, height: 380, top: -100, left: -100, background: 'radial-gradient(circle, rgba(164,22,26,0.08), transparent 70%)', filter: 'blur(48px)', animationDuration: '3.2s' }} />
        <div className="absolute rounded-full float-anim-slow" style={{ width: 320, height: 320, bottom: -80, right: -80, background: 'radial-gradient(circle, rgba(164,22,26,0.04), transparent 70%)', filter: 'blur(40px)', animationDelay: '1.2s' }} />
        <div className="absolute rounded-full float-anim-xslow" style={{ width: 220, height: 220, top: '38%', left: '58%', background: 'radial-gradient(circle, rgba(164,22,26,0.05), transparent 70%)', filter: 'blur(32px)', animationDelay: '2.5s' }} />
      </div>

      {/* Top bar */}
      <header className="relative z-10 flex items-center justify-between px-8 h-14">
        <h1 className="font-display font-semibold text-xl" style={{ color: '#E8ECF0', letterSpacing: '0.12em' }}>
          ABYSS
        </h1>
        <div className="flex items-center gap-3">
          <Link to="/projects" className="glass pressable rounded-full px-4 py-1.5 text-[12px] font-medium text-doc-text-secondary">
            ← Projects
          </Link>
          <span className="text-[11px] text-doc-text-muted">
            {currentProject.name}
          </span>
          <Link to="/role" className="glass pressable rounded-full px-3 py-1 text-[11px] text-doc-text-muted">
            {user?.role?.replace(/_/g, ' ')}
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-4 pb-24" style={{ marginTop: 88 }}>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-semibold text-doc-text text-center"
          style={{ fontSize: 'clamp(30px, 5vw, 46px)', letterSpacing: '-0.025em', lineHeight: 1.15 }}
        >
          Upload documents to analyse
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-[14px] text-doc-text-secondary text-[17px] text-center"
        >
          Drop your files. Ask questions. Get structured insights.
        </motion.p>

        <div className="mt-9 w-full">
          <UploadZone />
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 max-w-[620px] w-full justify-center">
            {files.map((f) => (
              <FileCard key={f.id} file={f} onRemove={removeFile} />
            ))}
          </div>
        )}

        <div className="mt-3 w-full">
          <LinkInput />
        </div>

        <div className="flex gap-2 justify-center flex-wrap mt-[22px]">
          {FORMAT_PILLS.map((p) => (
            <span key={p} className="glass rounded-full px-[14px] py-1 text-xs text-doc-text-muted">
              {p}
            </span>
          ))}
        </div>
      </main>

      <FAB />
    </div>
  );
}
