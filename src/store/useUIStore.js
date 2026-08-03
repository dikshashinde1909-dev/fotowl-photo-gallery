import { create } from 'zustand';

/**
 * Local-only UI state (no server data lives here — that's InstantDB's job,
 * and API cache is React Query's job). Keeping this separate avoids
 * re-rendering the whole app on every real-time event.
 */
export const useUIStore = create((set) => ({
  activeImage: null, // { id, url, fullUrl, alt, author, authorProfile }
  openImageView: (image) => set({ activeImage: image }),
  closeImageView: () => set({ activeImage: null }),
}));
