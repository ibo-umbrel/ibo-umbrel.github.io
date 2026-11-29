import { useEffect, useState } from 'react';

interface Props {
  value: string;
  label?: string;
  /** Render as a labeled button instead of an icon-only one. */
  text?: string;
  className?: string;
}

/** Copies `value` to the clipboard and briefly shows a check mark. */
export default function CopyButton({ value, label = 'Copy', text, className = 'copy-btn' }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      window.prompt(label, value);
    }
  }

  return (
    <button type="button" className={className} onClick={copy} aria-label={copied ? 'Copied!' : label} title={copied ? 'Copied!' : label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        {copied ? (
          <path d="m9 16.2-4.2-4.2-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z" />
        ) : (
          <path d="M8 3h11a2 2 0 0 1 2 2v11h-2V5H8V3Zm-3 4h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 2v10h10V9H5Z" />
        )}
      </svg>
      {text && <span>{copied ? 'Copied!' : text}</span>}
    </button>
  );
}
