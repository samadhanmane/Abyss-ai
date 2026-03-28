import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SparklesIcon } from '@heroicons/react/20/solid';
import { useAnalysisStore } from '@/store/analysisStore';

export default function FAB() {
  const navigate = useNavigate();
  const files = useAnalysisStore((s) => s.files);
  const hasFiles = files.length > 0;

  const handleClick = () => {
    navigate('/dashboard');
  };

  return (
    <motion.button
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.5 }}
      onClick={handleClick}
      className={`pressable fixed bottom-8 right-8 z-50
        rounded-full px-[34px] py-[15px]
        font-display font-medium text-[15px]
        flex items-center gap-[9px]
        ${hasFiles ? 'pulse-ring' : ''}`}
      style={{
        background: '#a4161a',
        color: '#E8E0E1',
        border: '1px solid rgba(255,255,255,0.25)',
        boxShadow: 'var(--shadow-amber)',
        transitionTimingFunction: 'cubic-bezier(0.34,1.56,0.64,1)',
      }}
    >
      <SparklesIcon className="w-[18px] h-[18px]" />
      Analyse
    </motion.button>
  );
}
