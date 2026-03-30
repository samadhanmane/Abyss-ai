import { motion } from 'framer-motion';
import type { PipelineStep, QueryResult } from '@/api/client';

const STEP_META: Record<string, { icon: string; label: string; color: string }> = {
  rewrite_query: { icon: '✍️', label: 'Query Rewrite', color: 'var(--glow)' },
  retrieve: { icon: '🔍', label: 'Retrieval', color: 'var(--particle)' },
  check_completeness: { icon: '✅', label: 'Completeness', color: 'var(--glow)' },
  needs_more_data: { icon: '⚠️', label: 'Needs Data', color: 'var(--ray)' },
  think: { icon: '🧠', label: 'AI Thinking', color: 'var(--glow)' },
  audit: { icon: '🔒', label: 'Audit', color: 'var(--particle)' },
  structure_output: { icon: '📊', label: 'Structure', color: 'var(--particle)' },
};

const STATUS_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  completed: { bg: 'rgba(0,180,216,0.10)', border: 'rgba(0,180,216,0.18)', text: 'var(--glow)' },
  failed: { bg: 'rgba(0,78,106,0.20)', border: 'rgba(0,180,216,0.15)', text: 'var(--particle)' },
  running: { bg: 'rgba(0,212,255,0.10)', border: 'rgba(0,212,255,0.22)', text: 'var(--ray)' },
  pending: { bg: 'rgba(0,78,106,0.16)', border: 'rgba(0,180,216,0.12)', text: 'var(--text-abyss)' },
  skipped: { bg: 'rgba(0,0,0,0.18)', border: 'rgba(0,180,216,0.10)', text: 'var(--text-abyss)' },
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
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
        <span
          className="whitespace-nowrap"
          style={{
            fontFamily: 'DM Sans',
            fontWeight: 300,
            fontSize: 10,
            letterSpacing: '0.12em',
            color: 'var(--text-abyss)',
            textTransform: 'uppercase',
          }}
        >
          Pipeline Steps · <span className="metric">{totalMs}</span>ms
        </span>
        <hr className="flex-1 border-none h-px" style={{ background: 'linear-gradient(90deg,transparent,rgba(0,180,216,0.25),transparent)' }} />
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
          const meta = STEP_META[s.name] || { icon: '⬛', label: s.name?.replace(/_/g, ' '), color: 'var(--text-abyss)' };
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
              <div className="text-[10px] text-doc-text-muted mt-0.5"><span className="metric">{s.duration_ms ?? 0}</span>ms</div>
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
            style={{
              background: auditPassed ? 'rgba(0,180,216,0.10)' : 'rgba(0,212,255,0.10)',
              border: auditPassed ? '1px solid rgba(0,180,216,0.22)' : '1px solid rgba(0,212,255,0.22)',
              color: auditPassed ? 'var(--glow)' : 'var(--ray)',
              fontFamily: 'DM Sans',
            }}
          >
            {auditPassed ? '✓ Audit Passed — No Hallucinations Detected' : '⚠ Audit Flagged — Review Recommended'}
          </span>
        </div>
      )}
    </div>
  );
}
