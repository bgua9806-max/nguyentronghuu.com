import { ENRICHED_PROJECTS } from './enriched_projects.mjs';
import { ENRICHED_POSTS_PART1 } from './enriched_posts_part1.mjs';
import { ENRICHED_POSTS_PART2 } from './enriched_posts_part2.mjs';

export const ENRICHED_POSTS = [...ENRICHED_POSTS_PART1, ...ENRICHED_POSTS_PART2];
export { ENRICHED_PROJECTS };

export const ENRICHED_PROJECTS_BY_SLUG = new Map(
  ENRICHED_PROJECTS.map((item) => [item.slug, item])
);

export const ENRICHED_POSTS_BY_SLUG = new Map(
  ENRICHED_POSTS.map((item) => [item.slug, item])
);

const DECORATIVE_EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

export function stripEmojis(value = '') {
  if (!value) return '';
  return String(value)
    .replace(DECORATIVE_EMOJI_REGEX, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/(<h[1-6][^>]*>)\s+/gi, '$1')
    .replace(/(<(?:p|li|strong|span|div)[^>]*>)\s+/gi, '$1');
}

export function sanitizeRichHtml(value = '') {
  if (!value) return '';
  let html = stripEmojis(value)
    .replace(
      /<div\s+style="[^"]*border-left:\s*4px\s+solid\s+#3b82f6[^"]*">/gi,
      '<div class="editorial-callout">'
    )
    .replace(
      /<div\s+style="background:\s*#f8fafc;\s*border:\s*1px\s+solid\s+#e2e8f0;\s*border-radius:\s*8px;\s*padding:\s*16px;?">/gi,
      '<div class="editorial-callout-card">'
    )
    .replace(/#1e1b4b/gi, '#18181b')
    .replace(/#312e81/gi, '#27272a')
    .replace(/#8b5cf6/gi, '#f59e0b')
    .replace(/#c4b5fd/gi, '#f59e0b')
    .replace(/#e0e7ff/gi, '#d4d4d8')
    .replace(/color:\s*#1e40af;?/gi, '')
    .replace(/color:\s*#334155;?/gi, '')
    .replace(/color:\s*#475569;?/gi, '')
    .replace(/background:\s*#f59e0b;\s*color:\s*#ffffff;/gi, 'background: #f59e0b; color: #18181b;');

  return html;
}
