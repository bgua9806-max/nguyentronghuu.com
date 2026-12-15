const DECORATIVE_EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

export function stripDecorativeEmojis(value = ''): string {
  if (!value) return '';
  return String(value)
    .replace(DECORATIVE_EMOJI_REGEX, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/(<h[1-6][^>]*>)\s+/gi, '$1')
    .replace(/(<(?:p|li|strong|span|div)[^>]*>)\s+/gi, '$1');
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

  // Harmonize off-brand violet/indigo CTA banners to luxury zinc + amber
  html = html
    .replace(/#1e1b4b/gi, '#18181b')
    .replace(/#312e81/gi, '#27272a')
    .replace(/#8b5cf6/gi, '#f59e0b')
    .replace(/#c4b5fd/gi, '#f59e0b')
    .replace(/#e0e7ff/gi, '#d4d4d8')
    .replace(/color:\s*#1e40af;?/gi, '')
    .replace(/color:\s*#334155;?/gi, '')
    .replace(/color:\s*#475569;?/gi, '');

  // Ensure contrast when CTA button background was swapped from #8b5cf6 to #f59e0b
  html = html.replace(
    /background:\s*#f59e0b;\s*color:\s*#ffffff;/gi,
    'background: #f59e0b; color: #18181b;'
  );

  // Wrap unwrapped tables in responsive container
  const placeholders: string[] = [];
  html = html.replace(/<div class="table-responsive-container">[\s\S]*?<\/table>\s*<\/div>/gi, (alreadyWrapped) => {
    const token = `__WRAPPED_TABLE_${placeholders.length}__`;
    placeholders.push(alreadyWrapped);
    return token;
  });
  html = html.replace(/<table[\s\S]*?<\/table>/gi, (tableMatch) => {
    return `<div class="table-responsive-container">${tableMatch}</div>`;
  });
  placeholders.forEach((original, index) => {
    html = html.replace(`__WRAPPED_TABLE_${index}__`, original);
  });

  return html;
}
