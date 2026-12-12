import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { useAnalysisStore } from '@/store/analysisStore';
import HUDFrame from '@/components/ui/HUDFrame';

export default function UploadZone() {
  const addRealFiles = useAnalysisStore((s) => s.addRealFiles);

  const onDrop = useCallback(
    (accepted: File[]) => { if (accepted.length > 0) addRealFiles(accepted); },
    [addRealFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: isDragActive ? 1.02 : 1 }}
        transition={
          isDragActive
            ? { type: 'spring', stiffness: 300, damping: 20 }
            : { duration: 0.6, delay: 0.2, ease: [0.34, 1.56, 0.64, 1] }
        }
      >
        <div
          {...getRootProps()}
          className={`glass floaty scan-line w-full max-w-[640px] mx-auto cursor-pointer text-center relative
            flex flex-col items-center justify-center
            ${isDragActive ? 'drag-active' : ''}`}
          style={{
            borderRadius: 24,
            border: isDragActive ? '2px dashed var(--glow)' : '1.5px dashed rgba(0,180,216,0.38)',
            padding: '52px 36px',
          }}
        >
          <input {...getInputProps()} aria-label="Upload due diligence files" />

          <svg
            className="float-anim"
            fill="none"
            viewBox="0 0 56 56"
            width={56}
            height={56}
            aria-hidden="true"
            style={{
              filter: 'drop-shadow(0 0 10px rgba(0,180,216,0.6))',
              marginBottom: 20,
            }}
          >
            <circle cx="28" cy="28" r="3" fill="var(--ray)" />
            <circle cx="28" cy="28" r="10" stroke="rgba(0,212,255,0.7)" strokeWidth="1.2" fill="none" />
            <circle cx="28" cy="28" r="18" stroke="rgba(0,180,216,0.45)" strokeWidth="1" fill="none" />
            <circle cx="28" cy="28" r="26" stroke="rgba(0,180,216,0.20)" strokeWidth="0.8" fill="none" />
            <line x1="28" y1="28" x2="46.4" y2="9.6" stroke="rgba(0,212,255,0.6)" strokeWidth="1" />
          </svg>

          <HUDFrame />

          <p className="font-display font-normal text-[18px]" style={{ color: 'var(--text-bright)' }}>
            {isDragActive ? 'Release files to upload' : 'Drop files to begin analysis'}
          </p>
          <p
            className="mt-2"
            style={{
              fontFamily: 'DM Sans',
              fontWeight: 300,
              fontSize: 12,
              color: 'var(--text-abyss)',
              letterSpacing: '0.06em',
            }}
          >
            PDF · DOCX · XLSX · CSV · TXT · Images · URLs
          </p>

          <span
            className="btn-primary pressable inline-block mt-8 rounded-full px-11 py-3.5 text-[14px] font-medium"
            style={{
              fontFamily: 'DM Sans',
              transition: 'all 0.28s cubic-bezier(0.34,1.56,0.64,1)',
            }}
          >
            Browse Files
          </span>
        </div>
      </motion.div>
    </div>
  );
}
