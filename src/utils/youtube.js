/**
 * @file utils/youtube.js
 * @description Mengonversi URL YouTube publik menjadi URL embed youtube-nocookie.com
 *   (mengurangi cookie tracking; domain ini sudah diizinkan di CSP frame-src).
 *
 *   Format yang didukung:
 *   - https://www.youtube.com/watch?v=VIDEO_ID
 *   - https://youtu.be/VIDEO_ID
 *   - https://www.youtube.com/shorts/VIDEO_ID
 *   - https://www.youtube.com/embed/VIDEO_ID
 */

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com']);
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const EMBED_BASE_URL = 'https://www.youtube-nocookie.com/embed/';

function extractVideoId(parsed) {
  if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1).split('/')[0];
  const queryId = parsed.searchParams.get('v');
  if (queryId) return queryId;
  const [, prefix, id] = parsed.pathname.split('/');
  return prefix === 'shorts' || prefix === 'embed' ? id : null;
}

/**
 * @param {string|null|undefined} url - URL YouTube
 * @returns {string|null} URL embed, atau null jika URL kosong/bukan video YouTube yang valid
 */
export function getYoutubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url.trim());
    if (!YOUTUBE_HOSTS.has(parsed.hostname)) return null;
    const videoId = extractVideoId(parsed);
    return videoId && VIDEO_ID_PATTERN.test(videoId) ? `${EMBED_BASE_URL}${videoId}` : null;
  } catch {
    return null;
  }
}
