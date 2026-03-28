import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import { apiGetDocumentContent, type DocContent } from '@/api/client';

interface Props {
  docId: string;
  filename: string;
  onClose: () => void;
  /** Optional: scroll to this page + highlight this text */
  targetPage?: number;
  highlightText?: string;
}

export default function DocumentViewer({ docId, filename, onClose, targetPage, highlightText }: Props) {
  const [content, setContent] = useState<DocContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState(highlightText || '');
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    setLoading(true);
    apiGetDocumentContent(docId)
      .then(setContent)
      .catch(e => setError(e instanceof Error ? e.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, [docId]);

  // Scroll to target page once content loads
  useEffect(() => {
    if (content && targetPage) {
      const el = pageRefs.current.get(targetPage);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
      }
    }
  }, [content, targetPage]);

  const highlightMatches = (text: string) => {
    if (!search.trim()) return text;
    const parts = text.split(new RegExp(`(${search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === search.toLowerCase()
        ? <mark key={i} style={{ background: 'var(--amber-40)', color: 'var(--text-primary)', borderRadius: 2, padding: '0 2px' }}>{part}</mark>
        : part
    );
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex"
        style={{ background: 'rgba(0,0,0,0.50)', backdropFilter: 'blur(6px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="ml-auto w-full max-w-[680px] h-full flex flex-col"
          style={{ background: 'var(--bg-page)' }}
        >
          {/* Header */}
          <div
            className="glass-deep flex items-center gap-3 px-5 py-3 flex-shrink-0"
            style={{ borderBottom: '1px solid var(--glass-border)' }}
          >
            <div className="flex-1 min-w-0">
              <h3 className="text-[14px] font-display font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                {filename}
              </h3>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {content ? `${content.page_count} page${content.page_count !== 1 ? 's' : ''}` : 'Loading...'}
              </p>
            </div>
            <button onClick={onClose} className="pressable rounded-full p-1.5 hover:bg-[var(--teal-10)]">
              <XMarkIcon className="w-5 h-5" style={{ color: 'var(--text-muted)' }} />
            </button>
          </div>

          {/* Search bar */}
          <div className="px-5 py-2 flex-shrink-0">
            <div
              className="glass rounded-full px-3 py-[6px] flex items-center gap-2"
              style={{ border: '1px solid var(--teal-20)' }}
            >
              <MagnifyingGlassIcon className="w-4 h-4 flex-shrink-0" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search in document..."
                className="flex-1 bg-transparent outline-none text-[12px]"
                style={{ color: 'var(--text-primary)' }}
              />
              {search && (
                <button onClick={() => setSearch('')} className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto px-5 pb-8">
            {loading && (
              <div className="flex items-center justify-center py-20">
                <div className="flex items-center gap-2">
                  <span className="w-[7px] h-[7px] rounded-full dot-1" style={{ background: 'var(--teal)' }} />
                  <span className="w-[7px] h-[7px] rounded-full dot-2" style={{ background: 'var(--teal)' }} />
                  <span className="w-[7px] h-[7px] rounded-full dot-3" style={{ background: 'var(--teal)' }} />
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl px-4 py-3 mt-4 text-[13px]"
                style={{ background: 'rgba(229,115,115,0.10)', color: '#D32F2F', border: '1px solid rgba(229,115,115,0.25)' }}>
                {error}
              </div>
            )}

            {content && content.pages.map((page) => (
              <div
                key={page.page_number}
                ref={el => { if (el) pageRefs.current.set(page.page_number, el); }}
                className="mb-6"
              >
                {/* Page header */}
                <div className="flex items-center gap-2 mb-2 sticky top-0 z-10 py-1"
                  style={{ background: 'var(--bg-page)' }}>
                  <span
                    className="text-[10px] font-bold uppercase tracking-wide rounded-full px-2.5 py-[2px]"
                    style={{
                      background: targetPage === page.page_number ? 'var(--amber-20)' : 'var(--teal-10)',
                      color: targetPage === page.page_number ? '#C77600' : 'var(--teal)',
                      border: `1px solid ${targetPage === page.page_number ? 'var(--amber-40)' : 'var(--teal-20)'}`,
                    }}
                  >
                    Page {page.page_number}
                  </span>
                  <hr className="flex-1 border-none h-px" style={{ background: 'var(--glass-border)' }} />
                </div>

                {/* Page text */}
                <div
                  className="glass rounded-[14px] p-4 text-[12px] leading-relaxed whitespace-pre-wrap"
                  style={{
                    color: 'var(--text-primary)',
                    fontFamily: 'ui-monospace, "Cascadia Code", "Source Code Pro", monospace',
                    wordBreak: 'break-word',
                  }}
                >
                  {highlightMatches(page.text)}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
