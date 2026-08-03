import { memo } from 'react';
import { useUIStore } from '../store/useUIStore';
import ReactionBar from './ReactionBar';

function ImageCard({ image }) {
  const openImageView = useUIStore((s) => s.openImageView);

  return (
    <div className="group relative overflow-hidden rounded-xl border border-dark-border bg-dark-surface">
      <button
        type="button"
        onClick={() => openImageView(image)}
        className="focus-ring block w-full"
        aria-label={`Open ${image.alt}`}
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-dark-surface2">
          <img
            src={image.thumbUrl}
            alt={image.alt}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      </button>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-2 pt-6">
        <p className="mb-1.5 truncate font-mono text-[11px] text-paper/60">{image.author}</p>
        <div onClick={(e) => e.stopPropagation()}>
          <ReactionBar image={image} compact />
        </div>
      </div>
    </div>
  );
}

// Prevent re-rendering every card when unrelated grid state changes.
export default memo(ImageCard);
