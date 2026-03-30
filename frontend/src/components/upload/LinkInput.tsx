import { useState } from 'react';
import { LinkIcon } from '@heroicons/react/20/solid';

export default function LinkInput() {
  const [url, setUrl] = useState('');

  return (
    <div
      className="glass w-full max-w-[640px] mx-auto flex items-center gap-[10px]"
      style={{ borderRadius: 999, padding: '10px 12px 10px 20px' }}
    >
      <LinkIcon className="w-4 h-4 flex-shrink-0" style={{ color: 'rgba(0,180,216,0.55)' }} />
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Paste a document URL or web link..."
        className="flex-1 bg-transparent outline-none"
        style={{
          fontFamily: 'DM Sans',
          fontWeight: 300,
          fontSize: 13,
          color: 'var(--text-bright)',
        }}
      />
      <button
        type="button"
        className="glass pressable flex-shrink-0"
        style={{
          borderRadius: 999,
          padding: '6px 18px',
          fontFamily: 'DM Sans',
          fontWeight: 400,
          fontSize: 12,
          color: 'var(--text-mid)',
        }}
      >
        Attach
      </button>
    </div>
  );
}
