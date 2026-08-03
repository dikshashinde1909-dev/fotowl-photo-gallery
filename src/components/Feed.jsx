import { useMemo } from 'react';
import { db } from '../lib/instant';
import { useUIStore } from '../store/useUIStore';

const FEED_LIMIT = 40;

export default function Feed() {
  const openImageView = useUIStore((s) => s.openImageView);

  // Global, unfiltered subscriptions — this is intentionally separate from
  // any per-image query so the feed keeps updating independently of
  // whichever image a user currently has open (see README: Feed vs Image View).
  const { isLoading, error, data } = db.useQuery({
    reactions: {},
    comments: {},
  });

  const items = useMemo(() => {
    const reactionItems = (data?.reactions ?? []).map((r) => ({
      key: `reaction-${r.id}`,
      kind: 'reaction',
      createdAt: r.createdAt,
      userName: r.userName,
      userColor: r.userColor,
      emoji: r.emoji,
      imageId: r.imageId,
      imageUrl: r.imageUrl,
    }));
    const commentItems = (data?.comments ?? []).map((c) => ({
      key: `comment-${c.id}`,
      kind: 'comment',
      createdAt: c.createdAt,
      userName: c.userName,
      userColor: c.userColor,
      text: c.text,
      imageId: c.imageId,
      imageUrl: c.imageUrl,
    }));
    return [...reactionItems, ...commentItems]
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, FEED_LIMIT);
  }, [data]);

  function handleFocus(item) {
    // Feed items only carry the raw image url/id (not full metadata from
    // Unsplash), so we reconstruct a minimal image object good enough to
    // open the shared modal and its live reactions/comments.
    openImageView({
      id: item.imageId,
      url: item.imageUrl,
      fullUrl: item.imageUrl,
      thumbUrl: item.imageUrl,
      alt: 'Gallery image',
      author: 'Unknown',
      authorProfile: undefined,
    });
  }

  return (
    <div className="sprocket flex h-full flex-col rounded-xl border border-dark-border">
      <div className="border-b border-dark-border bg-dark-surface px-4 py-3">
        <h2 className="font-display text-sm font-semibold tracking-wide text-paper">
          Live Feed
        </h2>
        <p className="font-mono text-[11px] text-paper/40">every reaction & comment, as it happens</p>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto bg-dark-surface p-3">
        {isLoading &&
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-dark-surface2" />
          ))}

        {error && <p className="text-sm text-red-400">Feed unavailable.</p>}

        {!isLoading && items.length === 0 && (
          <p className="p-4 text-center text-sm italic text-paper/30">
            Nothing yet. React or comment on a photo to start the feed.
          </p>
        )}

        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => handleFocus(item)}
            className="focus-ring flex w-full items-start gap-2 rounded-lg border border-dark-border bg-dark-surface2 p-2.5 text-left transition hover:border-safelight/50 animate-pulseIn"
          >
            <img src={item.imageUrl} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-paper/85">
                <span className="font-mono font-medium" style={{ color: item.userColor }}>
                  {item.userName}
                </span>{' '}
                {item.kind === 'reaction' ? (
                  <>
                    reacted <span>{item.emoji}</span>
                  </>
                ) : (
                  <>commented &ldquo;{truncate(item.text, 40)}&rdquo;</>
                )}
              </p>
              <p className="mt-0.5 text-[10px] text-paper/30">{formatTime(item.createdAt)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function truncate(str, n) {
  return str.length > n ? `${str.slice(0, n)}…` : str;
}

function formatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
