import { create } from 'zustand';

const ADJECTIVES = ['Amber', 'Silver', 'Copper', 'Violet', 'Cobalt', 'Crimson', 'Golden', 'Slate'];
const NOUNS = ['Lens', 'Shutter', 'Frame', 'Aperture', 'Negative', 'Print', 'Contact', 'Grain'];
const COLORS = ['#ff5a36', '#36c2ff', '#7dd87d', '#f6c945', '#c084fc', '#ff8a5c', '#5eead4', '#fb7185'];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateIdentity() {
  return {
    id: `user_${Math.random().toString(36).slice(2, 10)}`,
    name: `${randomFrom(ADJECTIVES)}${randomFrom(NOUNS)}${Math.floor(Math.random() * 90 + 10)}`,
    color: randomFrom(COLORS),
  };
}

const STORAGE_KEY = 'fotoowl_gallery_identity';

function loadOrCreateIdentity() {
  try {
    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) return JSON.parse(cached);
  } catch {
    /* sessionStorage unavailable, fall through */
  }
  const identity = generateIdentity();
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    /* ignore persistence failure — identity still works for this session */
  }
  return identity;
}

/** Lightweight per-tab anonymous identity used to attribute reactions/comments. */
export const useUserStore = create(() => loadOrCreateIdentity());
