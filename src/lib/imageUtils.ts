const LOCAL_WEBP_MAP: Record<string, string> = {
  '/images/agenthub-cover.png': '/images/agenthub-cover.webp',
  '/images/worktree-cover.png': '/images/worktree-cover.webp',
  '/images/worktree-x-cover.jpg': '/images/worktree-x-cover.webp',
  '/images/worktree-x-blog-cover.jpg': '/images/worktree-x-blog-cover.webp',
  '/images/mausbot-halong-cover.jpg': '/images/mausbot-halong-cover.webp',
  '/images/mausbot-halong-blog-cover.jpg': '/images/mausbot-halong-blog-cover.webp',
};

const LOCAL_THUMB_640_MAP: Record<string, string> = {
  '/images/agenthub-cover.webp': '/images/agenthub-cover-640w.webp',
  '/images/worktree-cover.webp': '/images/worktree-cover-640w.webp',
  '/images/worktree-x-cover.webp': '/images/worktree-x-cover-640w.webp',
  '/images/worktree-x-blog-cover.webp': '/images/worktree-x-blog-cover-640w.webp',
  '/images/mausbot-halong-cover.webp': '/images/mausbot-halong-cover-640w.webp',
  '/images/mausbot-halong-blog-cover.webp': '/images/mausbot-halong-blog-cover-640w.webp',
};

/**
 * Optimize Supabase Storage and known local cover URLs.
 * Serves 640w responsive WebP thumbnails for card views (width <= 640).
 */
export function optimizeImageUrl(url: string, width: number = 800, quality: number = 75): string {
  if (!url) return url;
  const webpUrl = LOCAL_WEBP_MAP[url] || url;
  if (width <= 640 && LOCAL_THUMB_640_MAP[webpUrl]) {
    return LOCAL_THUMB_640_MAP[webpUrl];
  }
  if (LOCAL_WEBP_MAP[url]) {
    return webpUrl;
  }
  if (import.meta.env.VITE_ENABLE_SUPABASE_TRANSFORM === 'true') {
    if (!url.includes('supabase.co/storage/v1/object/public/')) return url;
    return url.replace(
      '/storage/v1/object/public/',
      '/storage/v1/render/image/public/'
    ) + `?width=${width}&quality=${quality}`;
  }
  return url;
}
