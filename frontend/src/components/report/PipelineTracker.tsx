import { motion } from 'framer-motion';
import type { PipelineStep, QueryResult } from '@/api/client';

const STEP_META: Record<string, { icon: string; label: string; color: string }> = {
  rewrite_query: { icon: '✍️', label: 'Query Rewrite', color: '#800e13' },
  retrieve: { icon: '🔍', label: 'Retrieval', color: '#8b3a3e' },
  check_completeness: { icon: '✅', label: 'Completeness', color: '#800e13' },
  needs_more_data: { icon: '⚠️', label: 'Needs Data', color: '#c1464a' },
  think: { icon: '🧠', label: 'AI Thinking', color: '#800e13' },
  audit: { icon: '🔒', label: 'Audit', color: '#c1464a' },
  structure_output: { icon: '📊', label: 'Structure', color: '#8b3a3e' },
};

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  completed: { bg: 'rgba(128,14,19,0.15)', border: 'rgba(128,14,19,0.40)', text: '#800e13' },
  failed: { bg: 'rgba(229,115,115,0.12)', border: 'rgba(229,115,115,0.35)', text: '#ba181b' },
  running: { bg: 'rgba(164,22,26,0.12)', border: 'rgba(164,22,26,0.35)', text: '#c1464a' },
  pending: { bg: 'rgba(193,70,74,0.10)', border: 'rgba(193,70,74,0.25)', text: 'var(--text-muted)' },
  skipped: { bg: 'rgba(168,168,168,0.08)', border: 'rgba(168,168,168,0.20)', text: 'var(--text-muted)' },
};

interface Props {
  steps: PipelineStep[];
  query: QueryResult | null;
}

export default function PipelineTracker({ steps, query }: Props) {
  if (!steps || steps.length === 0) return null;

  const totalMs = steps.reduce((a, s) => a + (s.duration_ms ?? 0), 0);
  const auditPassed = query?.audit?.passed;

  return (
    <div className="mt-8 mb-4">
      <div className="flex items-center gap-[14px] mb-5">
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(128,14,19,0.30) 100%)' }} />
        <span className="text-xs text-doc-text-muted whitespace-nowrap">Pipeline Steps · {totalMs}ms</span>
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg, rgba(128,14,19,0.30) 0%, transparent 100%)' }} />
      </div>

      {/* Progress bar */}
      <div className="flex gap-[3px] mb-5 max-w-[700px] mx-auto">
        {steps.map((s, i) => {
          const sc = STATUS_COLORS[s.status] || STATUS_COLORS.pending;
          return (
            <motion.div
              key={i}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
              className="flex-1 h-[5px] rounded-full origin-left"
              style={{ background: sc.text }}
            />
          );
        })}
      </div>

      {/* Step cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 max-w-[700px] mx-auto">
        {steps.map((s, i) => {
          const meta = STEP_META[s.name] || { icon: '⬛', label: s.name?.replace(/_/g, ' '), color: '#8b3a3e' };
          const sc = STATUS_COLORS[s.status] || STATUS_COLORS.pending;
          const summary = s.output?.summary || s.output_summary || '';

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-[14px] p-3 text-center"
              style={{ background: sc.bg, border: `1px solid ${sc.border}` }}
            >
              <div className="text-[20px] mb-1">{meta.icon}</div>
              <div className="text-[11px] font-display font-semibold" style={{ color: sc.text }}>{meta.label}</div>
              <div className="text-[10px] text-doc-text-muted mt-0.5">{s.duration_ms ?? 0}ms</div>
              {summary && (
                <div className="text-[9px] text-doc-text-muted mt-1 line-clamp-2 leading-relaxed">{summary}</div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Audit badge */}
      {auditPassed !== undefined && (
        <div className="flex justify-center mt-4">
          <span
            className="text-[11px] font-medium rounded-full px-4 py-1.5"
            style={auditPassed ? {
              background: 'rgba(128,14,19,0.14)', border: '1px solid rgba(128,14,19,0.30)', color: '#800e13',
            } : {
              background: 'rgba(164,22,26,0.12)', border: '1px solid rgba(164,22,26,0.30)', color: '#c1464a',
            }}
          >
            {auditPassed ? '✓ Audit Passed — No Hallucinations Detected' : '⚠ Audit Flagged — Review Recommended'}
          </span>
        </div>
      )}
    </div>
  );
}
