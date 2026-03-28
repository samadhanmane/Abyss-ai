import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { useAnalysisStore } from '@/store/analysisStore';

export default function UploadZone() {
  const addRealFiles = useAnalysisStore((s) => s.addRealFiles);

  const onDrop = useCallback(
    (accepted: File[]) => {
      addRealFiles(accepted);
    },
    [addRealFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });
  const rootProps = getRootProps();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      onClick={rootProps.onClick}
      onKeyDown={rootProps.onKeyDown}
      role={rootProps.role}
      tabIndex={rootProps.tabIndex}
      className={`glass floaty w-full max-w-[620px] mx-auto rounded-[28px] cursor-pointer
        flex flex-col items-center justify-center px-9 py-[52px] text-center
        ${isDragActive ? 'drag-active' : ''}`}
      style={{
        border: `1.5px dashed ${isDragActive ? '#800e13' : 'rgba(128,14,19,0.45)'}`,
      }}
    >
      <input {...getInputProps()} />

      <svg
        className="w-11 h-11 float-anim mb-[18px]"
        fill="none"
        viewBox="0 0 48 48"
        stroke="#800e13"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M14 32c-4.42 0-8-3.58-8-8a8 8 0 0 1 7.2-7.96A12 12 0 0 1 36 18a8 8 0 0 1 0 16H14z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M24 22v12M20 26l4-4 4 4" />
      </svg>

      <p className="font-display font-medium text-[19px] text-doc-text">Drop your files here</p>
      <p className="text-[13px] text-doc-text-muted mt-[6px]">PDF · DOCX · XLSX · CSV · TXT · Images</p>

      <button
        type="button"
        className="pressable mt-7 font-display font-medium text-sm rounded-full px-10 py-[13px]"
        style={{
          background: '#c1464a',
          color: '#E8E0E1',
          boxShadow: 'var(--shadow-amber)',
          transitionTimingFunction: 'cubic-bezier(0.34,1.56,0.64,1)',
        }}
      >
        Browse Files
      </button>
    </motion.div>
  );
}
