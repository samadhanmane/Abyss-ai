import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ChatMessage as ChatMessageType } from '@/types/analysis';
import type { StructuredAnswer as SA } from '@/api/client';
import StructuredAnswerView from './StructuredAnswer';
import InlineGraph from './InlineGraph';

interface Props {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';
  const sa = message.graphData as unknown as SA | undefined;
  const hasStructured = !isUser && message.hasGraph && sa;
  const [showRaw, setShowRaw] = useState(false);

  /* ── User bubble ── */
  if (isUser) {
    return (
      <div className="flex justify-end">
        <motion.div
          initial={{ opacity: 0, x: 18, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: [0.34, 1.56, 0.64, 1] }}
          className="max-w-[68%] md:max-w-[74%] rounded-[18px_18px_4px_18px]"
          style={{
            background: 'rgba(0,180,216,0.14)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(0,180,216,0.30)',
            padding: '10px 16px',
            color: 'var(--text-bright)',
            boxShadow: '0 0 16px rgba(0,180,216,0.10)',
          }}
        >
          <p style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, lineHeight: 1.55 }}>
            {message.text}
          </p>
        </motion.div>
      </div>
    );
  }

  /* ── Assistant message ── */
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
      className="w-full"
    >
      {/* Summary bubble */}
      <div className="glass rounded-[4px_18px_18px_18px] mb-3" style={{ padding: '13px 17px', maxWidth: '74%' }}>
        <p style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.65 }}>
          {message.text}
        </p>

        {/* Needs more data warning */}
        {sa?.needs_more_data && (
          <div
            className="mt-3 rounded-[12px] px-3.5 py-2.5 text-[12px] flex items-start gap-2"
            style={{
              background: 'rgba(0,78,106,0.25)',
              border: '1px solid rgba(0,180,216,0.15)',
              color: 'var(--text-mid)',
            }}
          >
            <span className="text-[14px] mt-[-1px]">&#9888;</span>
            <div>
              <span style={{ fontWeight: 500 }}>Insufficient Data</span>
              <p className="opacity-80 mt-0.5">{sa.summary}</p>
            </div>
          </div>
        )}
      </div>

      {/* Full structured answer */}
      {hasStructured && !sa.needs_more_data && (
        <div className="space-y-3">
          {/* Inline chart when graph type is set */}
          {message.graphType && (
            <InlineGraph graphType={message.graphType} graphData={message.graphData} />
          )}
          <StructuredAnswerView data={sa} />

          {/* Toggle buttons */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowRaw(v => !v)}
              className="pressable text-[11px] font-medium rounded-full px-3.5 py-[5px] transition-all"
              style={{
                background: showRaw ? 'rgba(0,180,216,0.12)' : 'rgba(0,180,216,0.08)',
                border: '1px solid rgba(0,180,216,0.18)',
                color: 'var(--glow)',
              }}
            >
              {showRaw ? 'Hide Raw Answer' : 'Show Raw Answer'}
            </button>
          </div>

          {/* Raw answer expandable */}
          <AnimatePresence>
            {showRaw && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <pre
                  className="glass rounded-[16px] p-4 text-[11px] whitespace-pre-wrap overflow-x-auto"
                  style={{
                    color: 'var(--text-secondary)',
                    lineHeight: 1.65,
                    fontFamily: 'inherit',
                  }}
                >
                  {JSON.stringify(sa, null, 2)}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Needs data — still show coverage info */}
      {hasStructured && sa.needs_more_data && sa.data_coverage && (
        <StructuredAnswerView data={sa} />
      )}
    </motion.div>
  );
}
