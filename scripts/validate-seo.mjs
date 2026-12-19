import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const DIST_DIR = path.resolve('dist');
const failures = [];
const DECORATIVE_EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(target) : [target];
  }));
  return nested.flat();
};

const htmlFiles = (await walk(DIST_DIR)).filter((file) => file.endsWith('.html'));

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  const relative = path.relative(DIST_DIR, file).replaceAll('\\', '/');
  const isAdmin = relative === 'admin.html' || relative.startsWith('admin/');
  const isErrorPage = relative === '404.html';

  if (!/<link rel="canonical" href="https:\/\/nguyentronghuu\.com[^"#]*" \/>/.test(html)) {
    failures.push(`${relative}: missing or invalid canonical URL`);
  }

  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const [index, match] of schemas.entries()) {
    try {
      const parsed = JSON.parse(match[1]);
      const checkEntity = (node) => {
        if (!node || typeof node !== 'object') return;
        for (const key of ['author', 'creator', 'provider']) {
          if (node[key] && typeof node[key] === 'object' && !node[key].name) {
            failures.push(`${relative}: JSON-LD ${key} is missing inline Person name (dangling @id)`);
          }
        }
      };
      checkEntity(parsed);
    } catch (error) {
      failures.push(`${relative}: JSON-LD block ${index + 1} is invalid (${error.message})`);
    }
  }

  if (isAdmin || isErrorPage) {
    if (!html.includes('<meta name="robots" content="noindex, nofollow" />')) {
      failures.push(`${relative}: private/error page is not noindex`);
    }
    continue;
  }

  const rootStart = html.indexOf('<div id="root">');
  const bodyEnd = html.lastIndexOf('</body>');
  const rootHtml = rootStart >= 0 && bodyEnd > rootStart ? html.slice(rootStart, bodyEnd) : '';
  const plainText = rootHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plainText ? plainText.split(' ').length : 0;
  const h1Count = (rootHtml.match(/<h1(?:\s|>)/g) || []).length;

  if (!rootHtml.includes('data-prerendered="true"')) failures.push(`${relative}: full prerendered content is missing`);
  if (h1Count !== 1) failures.push(`${relative}: expected one prerendered H1, found ${h1Count}`);
  if (wordCount < 20) failures.push(`${relative}: prerendered content is too thin (${wordCount} words)`);

  const isDetailContent = relative.startsWith('blog/') || relative.startsWith('projects/') || relative.startsWith('services/');
  if (isDetailContent && wordCount < 250) {
    failures.push(`${relative}: detail content is incomplete (${wordCount} words < 250 minimum)`);
  }
  if (DECORATIVE_EMOJI_REGEX.test(rootHtml)) {
    failures.push(`${relative}: contains decorative emoji in prerendered HTML`);
  }
  if (relative.startsWith('services/') && !html.includes('"@type":"FAQPage"')) {
    failures.push(`${relative}: service page is missing FAQPage schema`);
  }
}

const sitemap = await readFile(path.join(DIST_DIR, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
if (sitemapUrls.length < 10) failures.push(`sitemap.xml: unexpectedly contains only ${sitemapUrls.length} URLs`);
if (new Set(sitemapUrls).size !== sitemapUrls.length) failures.push('sitemap.xml: contains duplicate URLs');

const robotsTxt = await readFile(path.join(DIST_DIR, 'robots.txt'), 'utf8');
for (const agent of ['OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Sitemap:']) {
  if (!robotsTxt.includes(agent)) {
    failures.push(`robots.txt: missing required GEO directive (${agent})`);
  }
}

const llmsTxt = await readFile(path.join(DIST_DIR, 'llms.txt'), 'utf8');
if (!llmsTxt.includes('# Nguyễn Trọng Hữu') || !llmsTxt.includes('## Dịch vụ') || !llmsTxt.includes('llms-full.txt')) {
  failures.push('llms.txt: required identity, sections, or llms-full.txt link are missing');
}

const llmsFullTxt = await readFile(path.join(DIST_DIR, 'llms-full.txt'), 'utf8');
if (llmsFullTxt.length < 150000 || !llmsFullTxt.includes('# PHẦN 2: CASE STUDY DỰ ÁN TIÊU BIỂU')) {
  failures.push(`llms-full.txt: corpus is unexpectedly short (${llmsFullTxt.length} chars) or missing sections`);
}

const requiredPillarSlugs = [
  'kien-truc-enterprise-rag-tieng-viet-hybrid-search-fts5-vector-rbac',
  'model-context-protocol-mcp-enterprise-kien-truc-tich-hop-erp-crm',
  'ai-finops-toi-uu-70-90-chi-phi-token-llm-prompt-caching-model-routing',
  'human-in-the-loop-ai-governance-kiem-soat-rui-ro-agent-tu-tri',
  'danh-gia-kiem-thu-he-thong-ai-agent-llm-evals-chong-ao-giac',
  'kien-truc-multi-agent-orchestration-dieu-phoi-da-tac-tu-phong-ban',
  'ai-document-intelligence-idp-boc-tach-chung-tu-hop-dong-erp',
  'zalo-conversational-erp-crm-bien-nhom-chat-thanh-he-dieu-hanh-doanh-nghiep',
  'geo-generative-engine-optimization-chien-luoc-thuong-hieu-b2b-tren-ai-search',
  'khung-tinh-roi-tco-va-lo-trinh-chuyen-doi-ai-doanh-nghiep-2026',
];

for (const slug of requiredPillarSlugs) {
  const pillarPath = path.join(DIST_DIR, 'blog', `${slug}.html`);
  try {
    const pillarHtml = await readFile(pillarPath, 'utf8');
    if (!pillarHtml.includes('"@type":"FAQPage"')) {
      failures.push(`blog/${slug}.html: Enterprise AI pillar is missing FAQPage JSON-LD schema`);
    }
    const rootStart = pillarHtml.indexOf('<div id="root">');
    const bodyEnd = pillarHtml.lastIndexOf('</body>');
    const plain = pillarHtml.slice(rootStart, bodyEnd).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const words = plain.split(' ').length;
    if (words < 900) {
      failures.push(`blog/${slug}.html: Enterprise AI pillar depth too thin (${words} words < 900)`);
    }
  } catch {
    failures.push(`blog/${slug}.html: missing prerendered Enterprise AI pillar file`);
  }
}

if (failures.length) {
  console.error(`SEO & GEO validation failed with ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`SEO & GEO validation passed for ${htmlFiles.length} HTML files, ${sitemapUrls.length} sitemap URLs, llms.txt, and llms-full.txt.`);
