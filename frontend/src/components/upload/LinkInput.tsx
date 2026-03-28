import { useState } from 'react';
import { LinkIcon } from '@heroicons/react/20/solid';

export default function LinkInput() {
  const [url, setUrl] = useState('');

  return (
    <div className="glass w-full max-w-[620px] mx-auto rounded-full px-5 py-[10px] flex items-center gap-[10px]">
      <LinkIcon className="w-4 h-4 flex-shrink-0" style={{ color: '#800e13' }} />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste a document URL..."
        className="flex-1 bg-transparent outline-none text-sm text-doc-text placeholder:text-doc-text-muted"
      />
      <button
        type="button"
        className="pressable font-medium text-xs rounded-full px-[18px] py-[6px] flex-shrink-0
          hover:border-[#800e13]"
        style={{
          background: 'rgba(193,70,74,0.60)',
          color: 'var(--text-primary)',
          border: '1px solid rgba(128,14,19,0.30)',
        }}
      >
        Attach
      </button>
    </div>
  );
}
