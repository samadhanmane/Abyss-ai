import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircleIcon, ChevronDownIcon } from '@heroicons/react/20/solid';
import ConfidenceRing from '@/components/charts/ConfidenceRing';
import BlockSkeleton from '@/components/ui/BlockSkeleton';
import type { ConfidenceSub } from '@/types/analysis';

interface Props {
  overall: number;
  summary: string;
  subcategories: ConfidenceSub[];
  isLoading: boolean;
  isOpen: boolean;
  onToggle: () => void;
}

function barFill(value: number) {
  if (value > 80) return 'rgba(128,14,19,1.0)';
  if (value >= 60) return 'rgba(128,14,19,0.75)';
  return 'rgba(193,70,74,0.90)';
}

export default function ConfidenceSummaryCard({ overall, summary, subcategories, isLoading, isOpen, onToggle }: Props) {
  return (
    <div className="glass floaty rounded-[22px] p-[22px]">
      {isLoading ? (
        <BlockSkeleton />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-[15px] h-[15px]" style={{ color: '#800e13' }} />
              <span className="font-display text-[10px] font-medium uppercase tracking-[0.13em]" style={{ color: '#800e13' }}>
                Confidence
              </span>
            </div>
            <span
              className="text-[11px] font-medium rounded-full px-[11px] py-[3px]"
              style={{
                background: 'rgba(128,14,19,0.14)',
                border: '1px solid rgba(128,14,19,0.28)',
                color: 'rgba(60,140,134,1.0)',
              }}
            >
              {overall}%
            </span>
          </div>

          <div className="mt-[14px]">
            <span className="font-display font-semibold text-[38px] leading-none text-doc-text">{overall}%</span>
          </div>

          <p className="text-[13px] text-doc-text-secondary leading-relaxed mt-2 line-clamp-2">{summary}</p>

          <button
            type="button"
            onClick={onToggle}
            className="flex items-center gap-[5px] mt-4 text-xs font-medium cursor-pointer"
            style={{ color: '#800e13' }}
          >
            {isOpen ? 'Hide Graph' : 'View Graph'}
            <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
              <ChevronDownIcon className="w-4 h-4" />
            </motion.span>
          </button>

          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(128,14,19,0.18)' }}>
                  <ConfidenceRing score={overall} />
                  <div className="mt-4 space-y-[10px]">
                    {subcategories.map((sub, i) => (
                      <div key={sub.label} className="flex items-center gap-[10px]">
                        <span className="text-xs text-doc-text-secondary w-32 flex-shrink-0">{sub.label}</span>
                        <div className="flex-1 h-[5px] rounded-full" style={{ background: 'rgba(193,70,74,0.40)' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${sub.value}%` }}
                            transition={{ duration: 0.7, delay: 0.1 * i, ease: 'easeOut' }}
                            className="h-full rounded-full"
                            style={{ background: barFill(sub.value) }}
                          />
                        </div>
                        <span className="text-xs font-medium w-8 text-right text-doc-text">{sub.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
