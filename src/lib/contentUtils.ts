const DECORATIVE_EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

export function decodeHtmlEntities(value = ''): string {
  if (!value) return '';
  return String(value)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;/gi, "'")
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&rarr;/gi, '→')
    .replace(/&larr;/gi, '←');
}

export function stripDecorativeEmojis(value = ''): string {
  if (!value) return '';
  return String(value)
    .replace(DECORATIVE_EMOJI_REGEX, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/(<h[1-6][^>]*>)\s+/gi, '$1')
    .replace(/(<(?:p|li|strong|span|div)[^>]*>)\s+/gi, '$1');
}

export function extractFaqsFromHtml(value = ''): { question: string; answer: string }[] {
  if (!value) return [];
  const faqs: { question: string; answer: string }[] = [];
  const detailsRegex = /<details\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi;
  for (const match of String(value).matchAll(detailsRegex)) {
    const question = stripDecorativeEmojis(match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    const answer = stripDecorativeEmojis(
      match[2]
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/\s+/g, ' ')
        .trim()
    );
    if (question && answer && question.length >= 10 && answer.length >= 25) {
      faqs.push({ question, answer });
    }
  }
  return faqs;
}

export function cleanEditorialHtml(value = ''): string {
  if (!value) return '';
  let html = String(value)
    .replace(/\\n/g, '\n')
    .replace(/font-family:[^;"]*;?/gi, '')
    .replace(/line-height:[^;"]*;?/gi, '')
    .replace(/font-size:[^;"]*;?/gi, '');

  html = stripDecorativeEmojis(html);

  // Convert legacy blue/light inline callouts into theme-aware editorial callouts
  html = html.replace(
    /<div\s+style="[^"]*border-left:\s*4px\s+solid\s+#3b82f6[^"]*">/gi,
    '<div class="editorial-callout">'
  );
  html = html.replace(
    /<div\s+style="background:\s*#f8fafc;\s*border:\s*1px\s+solid\s+#e2e8f0;\s*border-radius:\s*8px;\s*padding:\s*16px;?">/gi,
    '<div class="editorial-callout-card">'
  );

  // Convert legacy light-gradient CTA banners (e.g. Worktree X / MausBot) into dark/light-aware editorial CTA banner
  html = html.replace(
    /<div\s+style="[^"]*background:\s*linear-gradient\([^"]*(?:#f8fafc|#eef2ff)[^"]*\)[^"]*">/gi,
    '<div class="editorial-cta-banner">'
  );
  html = html.replace(
    /<div\s+style="[^"]*background:\s*linear-gradient\([^"]*#18181b[^"]*\)[^"]*">/gi,
    '<div class="editorial-cta-banner editorial-cta-banner--dark">'
  );

  // Harmonize off-brand violet/indigo/rainbow accents and light-only inline table/figure colors
  html = html
    .replace(/#1e1b4b/gi, '#18181b')
    .replace(/#312e81/gi, '#27272a')
    .replace(/#8b5cf6/gi, '#f59e0b')
    .replace(/#c4b5fd/gi, '#f59e0b')
    .replace(/#e0e7ff/gi, '#d4d4d8')
    .replace(/color:\s*#(?:4338ca|6b58d7|2563eb|d97706|b45309);?/gi, 'color: var(--editorial-accent);')
    .replace(/color:\s*#16a34a;?/gi, 'color: var(--editorial-positive);')
    .replace(/color:\s*#(?:dc2626|ca8a04|71717a);?/gi, 'color: var(--editorial-muted);')
    .replace(/color:\s*#0f172a;?/gi, '')
    .replace(/color:\s*#1e40af;?/gi, '')
    .replace(/color:\s*#334155;?/gi, '')
    .replace(/color:\s*#475569;?/gi, '')
    .replace(/border-bottom:\s*[12]px\s+solid\s+#(?:f4f4f5|f1f5f9|e4e4e7|e2e8f0);?/gi, '')
    .replace(/border-top:\s*1px\s+solid\s+#e4e4e7;?/gi, '')
    .replace(/border:\s*1px\s+solid\s+#(?:e4e4e7|e2e8f0);?/gi, '');

  // Harmonize dark CTA buttons inside editorial-cta-banner
  html = html.replace(
    /background:\s*#0f172a;\s*color:\s*#ffffff;/gi,
    'background: #f59e0b; color: #18181b;'
  );
  html = html.replace(
    /background:\s*#f59e0b;\s*color:\s*#ffffff;/gi,
    'background: #f59e0b; color: #18181b;'
  );

  // Wrap unwrapped tables in keyboard-accessible responsive region container
  const placeholders: string[] = [];
  html = html.replace(/<div\b[^>]*class="table-responsive-container"[^>]*>[\s\S]*?<\/table>\s*<\/div>/gi, (alreadyWrapped) => {
    const upgraded = alreadyWrapped.includes('tabindex=')
      ? alreadyWrapped
      : alreadyWrapped.replace(
          /<div\b([^>]*class="table-responsive-container"[^>]*)>/i,
          '<div tabindex="0" role="region" aria-label="Bảng dữ liệu phân tích"$1>'
        );
    const token = `__WRAPPED_TABLE_${placeholders.length}__`;
    placeholders.push(upgraded);
    return token;
  });
  html = html.replace(/<table[\s\S]*?<\/table>/gi, (tableMatch) => {
    return `<div tabindex="0" role="region" aria-label="Bảng dữ liệu phân tích" class="table-responsive-container">${tableMatch}</div>`;
  });
  placeholders.forEach((original, index) => {
    html = html.replace(`__WRAPPED_TABLE_${index}__`, original);
  });

  return html;
}
