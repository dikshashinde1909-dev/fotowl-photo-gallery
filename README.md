# Contact Sheet — Real-Time Gallery Interaction App

A multi-user gallery where reactions and comments sync live across everyone
looking at it, plus a global activity feed. Built for the FotoOwl React
Intern assignment (Round 1).

**Live app:** _add your deployed URL here_
**Repo:** _add your GitHub URL here_

---

## What it does

 **Gallery** — infinite-scrolling grid of Unsplash photos. Each card shows
  live emoji reaction counts and a quick-react button right in the grid.
 **Image view** — click any photo to open a focused modal with the full
  image, reactions, and a comment thread.
 **Real-time sync** — reactions and comments use InstantDB, so anyone else
  looking at the same image (or the feed) sees updates the instant they
  happen, no refresh or polling.
 **Live feed** — a running stream of every reaction and comment across the
  whole gallery, independent of whatever image you currently have open.
  Clicking a feed item jumps to that image.
 **Anonymous identity** — each browser tab gets a random name + color
  (e.g. `AmberLens42`) used to attribute reactions/comments, so you can open
  two tabs and immediately see "two users" interacting.

---

## 🛠 Setup Instructions

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Then fill in:

| Variable | Where to get it |
|---|---|
| `VITE_UNSPLASH_ACCESS_KEY` | [unsplash.com/developers](https://unsplash.com/developers) → New Application → copy the **Access Key** |
| `VITE_INSTANT_APP_ID` | [instantdb.com/dash](https://www.instantdb.com/dash) → Create App → copy the **App ID** |

> The app runs without keys too — `src/lib/unsplash.js` falls back to
> [picsum.photos](https://picsum.photos) placeholder images if no Unsplash
> key is set, so you can boot the UI immediately and wire up real photos
> after. InstantDB **does** require a real App ID for the real-time features
> to work (it's free and takes ~30 seconds to create).

### 3. Run locally

```bash
npm run dev
```

Open the printed `localhost` URL in **two browser tabs** side by side —
react/comment in one and watch it appear instantly in the other.

### 4. Build & deploy

```bash
npm run build
```

Deploy the `dist/` folder to Vercel / Netlify / Cloudflare Pages. Remember to
set the same two environment variables in your hosting provider's dashboard.

---

## 🧱 Architecture & Key React Decisions

```
src/
  lib/
    instant.js      → InstantDB client + all reaction/comment mutations
    unsplash.js      → Unsplash fetch + normalization + offline fallback
  store/
    useUserStore.js  → anonymous identity (Zustand)
    useUIStore.js     → local-only UI state: which image modal is open (Zustand)
  components/
    Gallery.jsx       → React Query useInfiniteQuery + IntersectionObserver
    ImageCard.jsx      → grid tile (memoized)
    ReactionBar.jsx     → live grouped emoji counts, reusable in grid + modal
    EmojiPicker.jsx      → emoji popover (bonus)
    ImageModal.jsx        → focused image view
    CommentThread.jsx      → live comment list + input
    Feed.jsx                → global real-time activity stream
    Layout.jsx               → page shell
```

**Three separate state systems, on purpose:**

1. **Server/API cache (Unsplash)** → React Query. Handles caching,
   pagination, retries, and loading/error states for the "images" part of
   the app, which doesn't need real-time sync.
2. **Real-time shared state (reactions/comments)** → InstantDB's
   `db.useQuery`. Each component subscribes only to the data it needs
   (per-image queries in `ReactionBar`/`CommentThread`, an unfiltered query
   in `Feed`), so an update to one image doesn't re-render the whole grid.
3. **Local UI state (identity, open modal)** → Zustand. Doesn't belong on a
   server and doesn't need caching, just simple global state without prop
   drilling.

**Image-level vs. feed-level sync** — `ReactionBar` and `CommentThread`
query InstantDB filtered by `imageId`, so only viewers of that specific
image re-render on its events. `Feed` runs a separate, unfiltered query
across the whole `reactions`/`comments` namespaces. The two subscriptions
are entirely independent, matching the assignment's requirement that both
update instantly and on their own.

**Other decisions:**

- Functional components + hooks only, no class components.
- `useMemo` in `ReactionBar`/`Feed` to avoid re-grouping/re-sorting on every
  render; `useCallback` for the reaction handler and the infinite-scroll
  observer callback; `memo` on `ImageCard` since the grid can hold dozens of
  cards.
- Controlled `<input>` for the comment box.
- Immutable updates throughout — InstantDB transactions are appended, never
  mutated in place, and React Query/Zustand state updates always return new
  objects/arrays.
- Toggle-to-remove reactions (clicking your own emoji again removes it)
  instead of unbounded duplicate reactions per user/emoji, for a more
  intuitive "liked/not liked" feel.
- Loading and error states are explicit everywhere data is fetched
  (skeletons for the grid, feed, and comment list; inline error messages
  instead of silent failures).

---

## 🗄 InstantDB Schema & Usage

InstantDB is schemaless on the client — the two namespaces below are
created implicitly the first time a transaction writes to them. (Optional:
you can lock this down with explicit types/permissions in the InstantDB
dashboard once your App ID is created.)

```
reactions
  id          string (auto)
  imageId     string   — which photo this reaction belongs to
  imageUrl    string   — denormalized so the Feed can render a thumbnail
                          without a second lookup
  emoji       string
  userId      string   — anonymous per-tab id
  userName    string
  userColor   string
  createdAt   number   — Date.now(), used for sort order

comments
  id          string (auto)
  imageId     string
  imageUrl    string
  text        string
  userId      string
  userName    string
  userColor   string
  createdAt   number
```

Reads use `db.useQuery`, which is a live subscription — no manual
WebSocket handling, polling, or cache invalidation needed; InstantDB pushes
the new state to every subscribed component automatically. Writes use
`db.transact` with `db.tx.<namespace>[id].update(...)` for creates and
`.delete()` for removing a user's own reaction/comment.

`imageUrl` is denormalized onto both namespaces specifically so the global
`Feed` can render without joining back to the Unsplash API response (which
may have scrolled out of the Gallery's React Query cache by the time an
event happens).

---

## 🚧 Challenges Faced & How They Were Solved

- **Keeping the feed independent from image views.** Initially it was
  tempting to derive the feed from whatever images were loaded in the
  Gallery. Solved by denormalizing `imageUrl` directly onto each
  reaction/comment record, so the feed is a fully standalone query with no
  dependency on Gallery state.
- **Avoiding re-render storms.** A single global reactions query would
  re-render every `ImageCard` on every reaction anywhere. Solved by scoping
  `db.useQuery` per-`imageId` inside `ReactionBar`/`CommentThread`, so only
  the relevant card/modal re-renders.
- **Running without API keys during development.** Added a local fallback
  in `unsplash.js` (picsum.photos) so the UI, infinite scroll, and
  interactions are all testable before an Unsplash key is issued.
- **Toggle vs. stacking reactions.** Decided a user re-clicking the same
  emoji should remove it rather than adding a duplicate, which needed
  checking existing reactions by `userId + emoji` before writing.

---

## 🔭 What I'd Improve With More Time

- Store full Unsplash metadata (not just the URL) with each reaction/comment
  so feed items clicked from a fresh session show the real author/dimensions
  instead of a generic placeholder.
- Add InstantDB **presence** to show who else is currently viewing the same
  image (true "multi-user" indicator, not just async interactions).
- Rate-limit / debounce comment submission and add basic profanity/length
  validation.
- Virtualize the gallery grid (e.g. `react-virtual`) for very large result
  sets instead of relying on plain infinite scroll.
- Add a lightweight test suite (Vitest + React Testing Library) around the
  reaction toggle logic and the feed merge/sort logic, which are the two
  most bug-prone pieces.
- Persist anonymous identity across tabs (currently per-tab via
  `sessionStorage`) with an optional "pick your name" step.

---

## 🚫 Constraints followed

- Functional components only, no class components.
- No copy-pasted full solutions — every file above was written for this
  assignment.
- Loading and error states handled explicitly (see Gallery, ReactionBar,
  CommentThread, Feed).
- Tailwind used directly for all styling — no UI kit hiding the markup/logic.
