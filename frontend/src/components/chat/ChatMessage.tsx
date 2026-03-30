import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { ChatMessage as ChatMessageType } from '@/types/analysis';
import type { StructuredAnswer as SA } from '@/api/client';
import StructuredAnswerView from './StructuredAnswer';

interface Props {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';
  const sa = message.graphData as unknown as SA | undefined;
  const hasFindings = !isUser && sa && ((sa.findings?.length ?? 0) > 0 || (sa.red_flags?.length ?? 0) > 0);
  const [showDetails, setShowDetails] = useState(false);
  const [showRaw, setShowRaw] = useState(false);

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[68%] md:max-w-[74%] rounded-[18px_18px_4px_18px]"
          style={{
            background: 'rgba(0,180,216,0.14)',
            border: '1px solid rgba(0,180,216,0.30)',
            padding: '10px 16px',
            color: 'var(--text-bright)',
          }}
        >
          <p style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, lineHeight: 1.55 }}>
            {message.text}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Summary */}
      <div className="glass rounded-[4px_18px_18px_18px] mb-3" style={{ padding: '13px 17px', maxWidth: '74%' }}>
        <p style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.65 }}>
          {message.text}
        </p>
        {sa?.needs_more_data && (
          <div className="mt-3 rounded-[12px] px-3.5 py-2.5 text-[12px] flex items-start gap-2"
            style={{ background: 'rgba(0,78,106,0.25)', border: '1px solid rgba(0,180,216,0.15)', color: 'var(--text-mid)' }}>
            <span className="text-[14px] mt-[-1px]">&#9888;</span>
            <div>
              <span style={{ fontWeight: 500 }}>Insufficient Data</span>
              <p className="opacity-80 mt-0.5">{sa.summary}</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick stat pills from metrics */}
      {sa?.metrics && sa.metrics.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 max-w-[74%]">
          {sa.metrics.slice(0, 4).map((m, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px]"
              style={{ background: 'rgba(0,180,216,0.10)', border: '1px solid rgba(0,180,216,0.18)' }}>
              <span style={{ color: 'var(--text-bright)', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, fontSize: 12 }}>{m.value}</span>
              <span style={{ color: 'var(--text-abyss)', fontWeight: 400 }}>{m.label}</span>
            </span>
          ))}
        </div>
      )}

      {/* Red flag pills */}
      {sa?.red_flags && sa.red_flags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2 max-w-[74%]">
          {sa.red_flags.slice(0, 3).map((rf, i) => (
            <span key={i} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-medium"
              style={{ background: 'rgba(255,80,80,0.10)', border: '1px solid rgba(255,80,80,0.20)', color: '#ff6b6b' }}>
              &#9873; {rf.title}
            </span>
          ))}
        </div>
      )}

      {/* Confidence + coverage mini bar */}
      {sa?.confidence != null && sa.confidence > 0 && (
        <div className="flex items-center gap-3 mb-2 max-w-[74%]">
          <span className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>Confidence</span>
          <div className="flex-1 h-[3px] rounded-full" style={{ background: 'rgba(0,180,216,0.12)', maxWidth: 120 }}>
            <div className="h-full rounded-full" style={{ width: `${sa.confidence}%`, background: sa.confidence > 70 ? 'var(--glow)' : '#ff6b6b' }} />
          </div>
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-mid)' }}>{sa.confidence}%</span>
        </div>
      )}

      {/* Toggle buttons */}
      {hasFindings && !sa.needs_more_data && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowDetails(v => !v)}
              className="pressable text-[11px] font-medium rounded-full px-3.5 py-[5px]"
              style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)' }}>
              {showDetails ? 'Hide Details' : `View Details (${sa.findings?.length ?? 0} findings, ${sa.red_flags?.length ?? 0} flags)`}
            </button>
            <button type="button" onClick={() => setShowRaw(v => !v)}
              className="pressable text-[11px] font-medium rounded-full px-3.5 py-[5px]"
              style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)' }}>
              {showRaw ? 'Hide Raw' : 'Raw JSON'}
            </button>
          </div>

          {showDetails && <StructuredAnswerView data={sa} />}

          <AnimatePresence>
            {showRaw && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <pre className="glass rounded-[16px] p-4 text-[11px] whitespace-pre-wrap overflow-x-auto max-h-[400px]"
                  style={{ color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                  {JSON.stringify(sa, null, 2)}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
