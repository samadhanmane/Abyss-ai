import { motion } from 'framer-motion';
import type { UploadedFile } from '@/types/analysis';

const dotColors: Record<UploadedFile['type'], string> = {
  pdf: 'rgba(128,14,19,1.0)',
  xlsx: 'rgba(128,14,19,0.85)',
  csv: 'rgba(193,70,74,1.0)',
  docx: 'rgba(128,14,19,0.70)',
  txt: 'rgba(193,70,74,0.80)',
  image: 'rgba(164,22,26,0.80)',
  other: 'rgba(193,70,74,0.60)',
};

interface Props {
  file: UploadedFile;
  onRemove: (id: string) => void;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

export default function FileCard({ file, onRemove }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, ease: [0.34, 1.56, 0.64, 1] }}
      className="glass flex items-center gap-2 rounded-full px-[14px] py-[6px] cursor-default"
    >
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: dotColors[file.type] }}
      />
      <span className="text-[13px] text-doc-text max-w-[128px] overflow-hidden text-ellipsis whitespace-nowrap">
        {file.name}
      </span>
      <span className="text-[11px] text-doc-text-muted">{formatSize(file.size)}</span>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onRemove(file.id); }}
        className="text-doc-text-muted hover:text-[rgba(164,22,26,0.9)] text-sm ml-[2px] cursor-pointer leading-none transition-colors"
      >
        ×
      </button>
    </motion.div>
  );
}
