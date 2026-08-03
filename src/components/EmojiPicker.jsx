import { useState, useRef, useEffect } from 'react';

const EMOJI_SET = ['❤️', '🔥', '😂', '😮', '👏', '😍', '💯', '👀'];

export default function EmojiPicker({ onPick, compact = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`focus-ring flex items-center justify-center rounded-full border border-dark-border bg-dark-surface2 text-paper/80 transition hover:border-safelight hover:text-safelight ${
          compact ? 'h-8 w-8 text-sm' : 'h-9 w-9 text-base'
        }`}
        aria-label="Add emoji reaction"
        aria-haspopup="true"
        aria-expanded={open}
      >
        😊+
      </button>
      {open && (
        <div className="absolute bottom-full left-1/2 z-30 mb-2 flex -translate-x-1/2 gap-1 rounded-xl border border-dark-border bg-dark-surface p-2 shadow-glow animate-pulseIn">
          {EMOJI_SET.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => {
                onPick(emoji);
                setOpen(false);
              }}
              className="focus-ring rounded-lg p-1.5 text-lg transition hover:scale-125 hover:bg-dark-surface2"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
