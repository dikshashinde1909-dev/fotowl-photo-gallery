const ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
const BASE_URL = 'https://api.unsplash.com';
const PER_PAGE = 15;

/**
 * Fetches a page of curated photos from Unsplash.
 * Falls back to a mock/placeholder set (picsum.photos) if no API key is
 * configured yet, so the app is runnable out of the box during setup.
 */
export async function fetchPhotos({ pageParam = 1, query = '' }) {
  if (!ACCESS_KEY || ACCESS_KEY === 'REPLACE_WITH_YOUR_UNSPLASH_ACCESS_KEY') {
    return fetchMockPhotos(pageParam);
  }

  const endpoint = query
    ? `${BASE_URL}/search/photos?query=${encodeURIComponent(query)}&page=${pageParam}&per_page=${PER_PAGE}`
    : `${BASE_URL}/photos?page=${pageParam}&per_page=${PER_PAGE}&order_by=popular`;

  const res = await fetch(endpoint, {
    headers: { Authorization: `Client-ID ${ACCESS_KEY}` },
  });

  if (!res.ok) {
    throw new Error(`Unsplash API error: ${res.status} ${res.statusText}`);
  }

  const data = await res.json();
  const results = query ? data.results : data;

  return {
    images: results.map(normalizeUnsplashPhoto),
    nextPage: results.length === PER_PAGE ? pageParam + 1 : undefined,
  };
}

function normalizeUnsplashPhoto(photo) {
  return {
    id: photo.id,
    url: photo.urls.regular,
    thumbUrl: photo.urls.small,
    fullUrl: photo.urls.full,
    alt: photo.alt_description || 'Unsplash photograph',
    author: photo.user?.name || 'Unknown',
    authorProfile: photo.user?.links?.html,
    width: photo.width,
    height: photo.height,
  };
}

// --- Local fallback so the app works before an Unsplash key is added ---
async function fetchMockPhotos(pageParam) {
  await new Promise((r) => setTimeout(r, 300)); // simulate latency
  const images = Array.from({ length: PER_PAGE }).map((_, i) => {
    const seed = (pageParam - 1) * PER_PAGE + i + 1;
    return {
      id: `mock-${seed}`,
      url: `https://picsum.photos/seed/gallery${seed}/800/600`,
      thumbUrl: `https://picsum.photos/seed/gallery${seed}/400/300`,
      fullUrl: `https://picsum.photos/seed/gallery${seed}/1600/1200`,
      alt: `Placeholder photo ${seed}`,
      author: 'Lorem Picsum',
      authorProfile: 'https://picsum.photos',
      width: 800,
      height: 600,
    };
  });
  return { images, nextPage: pageParam < 6 ? pageParam + 1 : undefined };
}
