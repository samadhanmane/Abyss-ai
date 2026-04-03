import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import type { ChatMessage as ChatMessageType } from '@/types/analysis';
import type { StructuredAnswer as SA } from '@/api/client';
import { apiReviewQuery } from '@/api/client';
import StructuredAnswerView from './StructuredAnswer';

interface Props {
  message: ChatMessageType;
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === 'user';
  const sa = message.graphData as unknown as SA | undefined;
  const hasFindings = !isUser && sa && ((sa.findings?.length ?? 0) > 0 || (sa.red_flags?.length ?? 0) > 0);
  const [showDetails, setShowDetails] = useState(true);
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);
  const [reviewStatus, setReviewStatus] = useState(message.reviewStatus || 'pending_review');
  const [editingReview, setEditingReview] = useState(false);
  const [editText, setEditText] = useState('');
  const [reviewLoading, setReviewLoading] = useState(false);

  const handleCopy = useCallback(() => {
    let text = message.text + '\n';

    if (sa) {
      // Metrics
      if (sa.metrics && sa.metrics.length > 0) {
        text += '\nKey Metrics:\n';
        sa.metrics.forEach(m => { text += `  ${m.label}: ${m.value}\n`; });
      }
      // Confidence
      if (sa.confidence != null && sa.confidence > 0) {
        text += `\nConfidence: ${sa.confidence}%\n`;
      }
      // Findings
      if (sa.findings && sa.findings.length > 0) {
        text += `\nFindings (${sa.findings.length}):\n`;
        sa.findings.forEach(f => {
          text += `  [${(f.severity || 'info').toUpperCase()}] ${f.title}\n`;
          if (f.description) text += `    ${f.description}\n`;
          if (f.source) text += `    Source: ${f.source.file}, Page ${f.source.page}\n`;
        });
      }
      // Red flags
      if (sa.red_flags && sa.red_flags.length > 0) {
        text += `\nRed Flags (${sa.red_flags.length}):\n`;
        sa.red_flags.forEach(rf => {
          text += `  >> ${rf.title}\n`;
          if (rf.description) text += `    ${rf.description}\n`;
        });
      }
      // Recommendations
      if (sa.recommendations && sa.recommendations.length > 0) {
        text += '\nRecommendations:\n';
        sa.recommendations.forEach(r => { text += `  > ${r}\n`; });
      }
      // Sources
      if (sa.sources && sa.sources.length > 0) {
        text += '\nSources:\n';
        sa.sources.forEach(s => {
          const name = s.file || s.filename || 'Unknown';
          text += `  ${name}${s.page != null ? `, Page ${s.page}` : ''}\n`;
        });
      }
    }

    navigator.clipboard.writeText(text.trim()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }, [message.text, sa]);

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
      {/* Summary with markdown + copy button */}
      <div className="glass rounded-[4px_18px_18px_18px] mb-3 group/msg relative" style={{ padding: '13px 17px', maxWidth: '74%' }}>
        <div className="prose-chat">
          <ReactMarkdown
            components={{
              p: ({ children }) => <p style={{ fontFamily: 'DM Sans', fontWeight: 400, fontSize: 14, color: 'var(--text-mid)', lineHeight: 1.65, margin: '4px 0' }}>{children}</p>,
              strong: ({ children }) => <strong style={{ color: 'var(--text-bright)', fontWeight: 600 }}>{children}</strong>,
              em: ({ children }) => <em style={{ color: 'var(--text-deep)' }}>{children}</em>,
              ul: ({ children }) => <ul style={{ paddingLeft: 18, margin: '6px 0' }}>{children}</ul>,
              ol: ({ children }) => <ol style={{ paddingLeft: 18, margin: '6px 0' }}>{children}</ol>,
              li: ({ children }) => <li style={{ fontSize: 13, color: 'var(--text-mid)', lineHeight: 1.6, marginBottom: 2 }}>{children}</li>,
              h1: ({ children }) => <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-bright)', margin: '8px 0 4px' }}>{children}</h3>,
              h2: ({ children }) => <h4 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-bright)', margin: '8px 0 4px' }}>{children}</h4>,
              h3: ({ children }) => <h5 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-bright)', margin: '6px 0 3px' }}>{children}</h5>,
              code: ({ children, className }) => {
                const isBlock = className?.includes('language-');
                if (isBlock) {
                  return (
                    <pre className="glass rounded-lg p-3 my-2 overflow-x-auto" style={{ fontSize: 12, color: 'var(--text-deep)', fontFamily: 'JetBrains Mono, monospace' }}>
                      <code>{children}</code>
                    </pre>
                  );
                }
                return <code style={{ background: 'rgba(0,180,216,0.10)', padding: '1px 5px', borderRadius: 4, fontSize: 12, color: 'var(--glow)', fontFamily: 'JetBrains Mono, monospace' }}>{children}</code>;
              },
              blockquote: ({ children }) => (
                <blockquote style={{ borderLeft: '3px solid var(--glow)', paddingLeft: 12, margin: '8px 0', opacity: 0.8 }}>{children}</blockquote>
              ),
            }}
          >
            {message.text}
          </ReactMarkdown>
        </div>

        {/* Copy button */}
        <button
          onClick={handleCopy}
          className="absolute top-2 right-2 opacity-0 group-hover/msg:opacity-100 transition-opacity pressable rounded-md p-1"
          style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid var(--glass-border)' }}
          title="Copy response"
        >
          {copied ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-abyss)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
            </svg>
          )}
        </button>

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

      {/* Confidence bar with tooltip */}
      {sa?.confidence != null && sa.confidence > 0 && (
        <div className="flex items-center gap-3 mb-2 max-w-[74%] group/conf relative">
          <span className="text-[10px] cursor-help" style={{ color: 'var(--text-abyss)' }}>Confidence</span>
          <div className="flex-1 h-[3px] rounded-full" style={{ background: 'rgba(0,180,216,0.12)', maxWidth: 120 }}>
            <div className="h-full rounded-full" style={{ width: `${sa.confidence}%`, background: sa.confidence > 70 ? 'var(--glow)' : '#ff6b6b' }} />
          </div>
          <span className="text-[10px] font-mono" style={{ color: 'var(--text-mid)' }}>{sa.confidence}%</span>
          {/* Tooltip */}
          <div className="absolute bottom-full left-0 mb-1 hidden group-hover/conf:block z-50">
            <div className="glass-deep rounded-lg px-3 py-2 text-[10px] w-[220px]"
              style={{ border: '1px solid var(--glass-border)', color: 'var(--text-mid)', boxShadow: 'var(--shadow-deep)' }}>
              How confident the AI is in this answer based on the quality and relevance of source documents found. Above 70% = high confidence.
            </div>
          </div>
        </div>
      )}

      {/* Human-in-the-Loop Review Banner */}
      {!isUser && message.queryId && (
        <div className="mb-2 max-w-[74%]">
          {reviewStatus === 'pending_review' && (
            <div className="rounded-xl px-4 py-3" style={{ background: 'rgba(230,184,0,0.08)', border: '1px solid rgba(230,184,0,0.20)' }}>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 rounded-full" style={{ background: '#e6b800' }} />
                <span className="text-[11px] font-semibold" style={{ color: '#e6b800' }}>Pending Review</span>
                <span className="text-[10px]" style={{ color: 'var(--text-abyss)' }}>AI-generated — requires human approval</span>
              </div>
              {!editingReview ? (
                <div className="flex gap-2">
                  <button onClick={async () => {
                    setReviewLoading(true);
                    try { await apiReviewQuery(message.queryId!, 'approve'); setReviewStatus('approved'); } finally { setReviewLoading(false); }
                  }} disabled={reviewLoading}
                    className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                    style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)', color: '#4ade80' }}>
                    Approve
                  </button>
                  <button onClick={() => { setEditingReview(true); setEditText(message.text); }}
                    className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                    style={{ background: 'rgba(0,180,216,0.08)', border: '1px solid rgba(0,180,216,0.18)', color: 'var(--glow)' }}>
                    Edit & Approve
                  </button>
                  <button onClick={async () => {
                    setReviewLoading(true);
                    try { await apiReviewQuery(message.queryId!, 'reject'); setReviewStatus('rejected'); } finally { setReviewLoading(false); }
                  }} disabled={reviewLoading}
                    className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                    style={{ background: 'rgba(255,80,80,0.08)', border: '1px solid rgba(255,80,80,0.18)', color: '#ff6b6b' }}>
                    Reject
                  </button>
                </div>
              ) : (
                <div>
                  <textarea value={editText} onChange={e => setEditText(e.target.value)} rows={3}
                    className="w-full rounded-lg px-3 py-2 text-[12px] outline-none resize-none mb-2"
                    style={{ background: 'rgba(0,78,106,0.20)', border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }} />
                  <div className="flex gap-2">
                    <button onClick={async () => {
                      setReviewLoading(true);
                      try { await apiReviewQuery(message.queryId!, 'edit', editText); setReviewStatus('edited'); } finally { setReviewLoading(false); setEditingReview(false); }
                    }} disabled={reviewLoading}
                      className="pressable rounded-lg px-3 py-1.5 text-[11px] font-medium"
                      style={{ background: 'var(--glow)', color: 'var(--abyss)' }}>
                      Save & Approve
                    </button>
                    <button onClick={() => setEditingReview(false)} className="text-[11px]" style={{ color: 'var(--text-abyss)' }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          )}
          {reviewStatus === 'approved' && (
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
              <span className="text-[10px] font-medium" style={{ color: '#4ade80' }}>Approved</span>
            </div>
          )}
          {reviewStatus === 'edited' && (
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: 'rgba(0,180,216,0.06)', border: '1px solid rgba(0,180,216,0.15)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--glow)" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              <span className="text-[10px] font-medium" style={{ color: 'var(--glow)' }}>Edited & Approved</span>
            </div>
          )}
          {reviewStatus === 'rejected' && (
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ background: 'rgba(255,80,80,0.06)', border: '1px solid rgba(255,80,80,0.15)' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff6b6b" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              <span className="text-[10px] font-medium" style={{ color: '#ff6b6b' }}>Rejected</span>
            </div>
          )}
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
