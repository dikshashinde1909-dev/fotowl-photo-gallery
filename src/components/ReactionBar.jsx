import { useMemo, useCallback } from 'react';
import { db, addReaction, removeReaction } from '../lib/instant';
import { useUserStore } from '../store/useUserStore';
import EmojiPicker from './EmojiPicker';

/**
 * Subscribes to reactions for a single image and renders live grouped counts.
 * Real-time sync comes for free from db.useQuery — InstantDB pushes updates
 * to every subscribed client the moment a transaction commits.
 */
export default function ReactionBar({ image, compact = false }) {
  const user = useUserStore();
  const { isLoading, error, data } = db.useQuery({
    reactions: { $: { where: { imageId: image.id } } },
  });

  const reactions = data?.reactions ?? [];

  const grouped = useMemo(() => {
    const map = new Map();
    for (const r of reactions) {
      if (!map.has(r.emoji)) map.set(r.emoji, []);
      map.get(r.emoji).push(r);
    }
    return Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [reactions]);

  const handlePick = useCallback(
    (emoji) => {
      // Toggle: if this user already reacted with this emoji on this image, remove it.
      const mine = reactions.find((r) => r.emoji === emoji && r.userId === user.id);
      if (mine) {
        removeReaction(mine.id);
      } else {
        addReaction({ imageId: image.id, imageUrl: image.url, emoji, user });
      }
    },
    [reactions, user, image]
  );

  if (error) {
    return <span className="text-xs text-red-400">Reactions unavailable</span>;
  }

  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? '' : 'gap-2'}`}>
      {isLoading && <span className="h-6 w-10 animate-pulse rounded-full bg-dark-surface2" />}
      {!isLoading &&
        grouped.map(([emoji, list]) => {
          const mine = list.some((r) => r.userId === user.id);
          return (
            <button
              key={emoji}
              type="button"
              onClick={() => handlePick(emoji)}
              className={`focus-ring flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition animate-popIn ${
                mine
                  ? 'border-safelight bg-safelight/15 text-safelight'
                  : 'border-dark-border bg-dark-surface2 text-paper/80 hover:border-safelight/60'
              }`}
              title={list.map((r) => r.userName).join(', ')}
            >
              <span>{emoji}</span>
              <span className="font-mono">{list.length}</span>
            </button>
          );
        })}
      <EmojiPicker onPick={handlePick} compact={compact} />
    </div>
  );
}
