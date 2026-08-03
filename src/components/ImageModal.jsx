import { useEffect } from 'react';
import { useUIStore } from '../store/useUIStore';
import ReactionBar from './ReactionBar';
import CommentThread from './CommentThread';

export default function ImageModal() {
  const activeImage = useUIStore((s) => s.activeImage);
  const closeImageView = useUIStore((s) => s.closeImageView);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') closeImageView();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeImageView]);

  if (!activeImage) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-pulseIn"
      onClick={closeImageView}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex h-[85vh] w-full max-w-5xl overflow-hidden rounded-2xl border border-dark-border bg-dark-surface shadow-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative hidden flex-1 bg-black md:block">
          <img src={activeImage.fullUrl} alt={activeImage.alt} className="h-full w-full object-contain" />
          <button
            type="button"
            onClick={closeImageView}
            className="focus-ring absolute right-3 top-3 rounded-full bg-black/60 px-3 py-1.5 text-sm text-paper hover:bg-black/80"
          >
            ✕ Close
          </button>
        </div>

        <div className="flex w-full flex-col md:w-[380px] md:border-l md:border-dark-border">
          <div className="border-b border-dark-border p-4 md:hidden">
            <img
              src={activeImage.url}
              alt={activeImage.alt}
              className="mb-2 max-h-40 w-full rounded-lg object-cover"
            />
            <button type="button" onClick={closeImageView} className="focus-ring text-xs text-safelight">
              ✕ Close
            </button>
          </div>

          <div className="border-b border-dark-border p-4">
            <p className="font-display text-sm font-medium text-paper">
              Shot by{' '}
              <a
                href={activeImage.authorProfile}
                target="_blank"
                rel="noreferrer"
                className="text-safelight hover:underline"
              >
                {activeImage.author}
              </a>
            </p>
            <div className="mt-3">
              <ReactionBar image={activeImage} />
            </div>
          </div>

          <div className="flex-1 overflow-hidden p-4">
            <CommentThread image={activeImage} />
          </div>
        </div>
      </div>
    </div>
  );
}
