import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import UploadZone from '@/components/upload/UploadZone';
import FileCard from '@/components/upload/FileCard';
import LinkInput from '@/components/upload/LinkInput';
import FAB from '@/components/ui/FAB';
import { useAnalysisStore, useAuthStore } from '@/store/analysisStore';
import DepthMeter from '@/components/ui/DepthMeter';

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
    <>
      <div style={{ position: 'relative', zIndex: 1, minHeight: '100vh' }} className="flex flex-col">
        {/* Top bar */}
        <header
          className="flex items-center justify-between"
          style={{ height: 60, padding: '0 36px', background: 'transparent' }}
        >
          <h1
            className="glow-text"
            style={{
              fontFamily: 'Sora',
              fontWeight: 300,
              fontSize: 22,
              color: 'var(--text-bright)',
              letterSpacing: '0.08em',
            }}
          >
            ABYSS
          </h1>

          <div className="flex items-center gap-3">
            <DepthMeter />
            <Link
              to="/projects"
              className="glass pressable"
              style={{
                borderRadius: 999,
                padding: '8px 22px',
                fontFamily: 'DM Sans',
                fontSize: 13,
                fontWeight: 400,
                color: 'var(--text-mid)',
              }}
            >
              Projects
            </Link>
            <Link
              to="/role"
              className="glass pressable"
              style={{
                borderRadius: 999,
                padding: '8px 16px',
                fontFamily: 'DM Sans',
                fontSize: 12,
                fontWeight: 400,
                color: 'var(--text-mid)',
              }}
              title="Role"
            >
              {user?.role?.replace(/_/g, ' ')}
            </Link>
            <button
              type="button"
              onClick={logout}
              className="glass pressable"
              style={{
                borderRadius: 999,
                padding: '8px 18px',
                fontFamily: 'DM Sans',
                fontSize: 12,
                fontWeight: 400,
                color: 'var(--text-mid)',
              }}
              title="Sign out"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Hero */}
        <main className="flex-1 flex flex-col items-center px-4 pb-24" style={{ marginTop: 96, textAlign: 'center' }}>
          <div className="glass" style={{
            display: 'inline-flex',
            borderRadius: 999,
            padding: '4px 18px',
            fontFamily: 'DM Sans',
            fontSize: 10,
            fontWeight: 400,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--glow)',
            border: '1px solid rgba(0,180,216,0.30)',
            marginBottom: 20,
          }}>
            DEEP DOCUMENT INTELLIGENCE
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="glow-text"
            style={{
              fontFamily: 'Sora',
              fontWeight: 300,
              fontSize: 'clamp(32px,5vw,52px)',
              color: 'var(--text-bright)',
              letterSpacing: '-0.025em',
              lineHeight: 1.12,
            }}
          >
            Dive into your documents
          </motion.h2>

          <p
            style={{
              marginTop: 16,
              fontFamily: 'DM Sans',
              fontWeight: 300,
              fontSize: 17,
              color: 'var(--text-mid)',
            }}
          >
            Upload any file. Ask anything. Surface the truth.
          </p>

          <div style={{ maxWidth: 640, margin: '44px auto 0', width: '100%' }}>
            <UploadZone />
          </div>

          {files.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-[14px]" style={{ maxWidth: 640, width: '100%', justifyContent: 'center' }}>
              {files.map((f) => (
                <FileCard key={f.id} file={f} onRemove={removeFile} />
              ))}
            </div>
          )}

          <div style={{ maxWidth: 640, margin: '12px auto 0', width: '100%' }}>
            <LinkInput />
          </div>

          <div className="flex gap-2 justify-center flex-wrap mt-6">
            {FORMAT_PILLS.map((p) => (
              <span
                key={p}
                className="glass"
                style={{
                  borderRadius: 999,
                  padding: '3px 13px',
                  fontFamily: 'DM Sans',
                  fontWeight: 300,
                  fontSize: 11,
                  color: 'var(--text-abyss)',
                  letterSpacing: '0.05em',
                }}
              >
                {p}
              </span>
            ))}
          </div>
        </main>

        <FAB />
      </div>
    </>
  );
}
