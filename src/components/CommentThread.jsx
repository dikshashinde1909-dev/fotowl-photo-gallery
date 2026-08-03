import { useState } from 'react';
import { db, addComment, removeComment } from '../lib/instant';
import { useUserStore } from '../store/useUserStore';

export default function CommentThread({ image }) {
  const user = useUserStore();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { isLoading, error, data } = db.useQuery({
    comments: { $: { where: { imageId: image.id } } },
  });

  const comments = (data?.comments ?? []).slice().sort((a, b) => a.createdAt - b.createdAt);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      await addComment({ imageId: image.id, imageUrl: image.url, text: trimmed, user });
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-dark-surface2" />
          ))}

        {error && <p className="text-sm text-red-400">Couldn&apos;t load comments.</p>}

        {!isLoading && comments.length === 0 && (
          <p className="text-sm italic text-paper/40">No comments yet — say something first.</p>
        )}

        {comments.map((c) => (
          <div key={c.id} className="animate-pulseIn rounded-lg border border-dark-border bg-dark-surface2 p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="font-mono text-xs font-medium" style={{ color: c.userColor }}>
                {c.userName}
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-paper/30">{formatTime(c.createdAt)}</span>
                {c.userId === user.id && (
                  <button
                    type="button"
                    onClick={() => removeComment(c.id)}
                    className="focus-ring text-[10px] text-paper/40 hover:text-safelight"
                  >
                    delete
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm leading-snug text-paper/90">{c.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex gap-2 border-t border-dark-border pt-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Comment as ${user.name}...`}
          className="focus-ring w-full rounded-lg border border-dark-border bg-dark-surface px-3 py-2 text-sm text-paper placeholder:text-paper/30"
          maxLength={280}
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="focus-ring shrink-0 rounded-lg bg-safelight px-4 py-2 text-sm font-medium text-dark-bg transition disabled:cursor-not-allowed disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}

function formatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60_000) return 'just now';
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
