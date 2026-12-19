import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { getServiceFaqs } from '../src/data/serviceFaqs.js';
import {
  ENRICHED_PROJECTS_BY_SLUG,
  ENRICHED_POSTS_BY_SLUG,
  extractFaqsFromHtml,
  sanitizeRichHtml,
  stripEmojis,
} from './enriched_cms_content.mjs';

const SITE_URL = 'https://nguyentronghuu.com';
const SITE_NAME = 'Nguyễn Trọng Hữu';
const DEFAULT_IMAGE = `${SITE_URL}/images/hero-portrait.jpg`;
const DIST_DIR = path.resolve('dist');
const CONTACT_EMAIL = 'nguyentronghuu1905@gmail.com';
const CONTACT_PHONE = '0845555851';
const FACEBOOK_URL = 'https://www.facebook.com/nguyen.trong.huu.838820/';

const PERSON_ENTITY = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: SITE_NAME,
  alternateName: 'Nguyen Trong Huu',
  url: `${SITE_URL}/about`,
  image: DEFAULT_IMAGE,
  jobTitle: 'Chuyên gia Tư vấn Giải pháp Công nghệ & AI Automation',
  knowsAbout: [
    'AI Automation',
    'Multi-Agent Systems',
    'Model Context Protocol (MCP)',
    'Enterprise RAG Architecture',
    'AI FinOps & Prompt Caching',
    'AI Governance & Human-in-the-Loop',
    'LLM Evaluation & Guardrails',
    'AI Document Intelligence (IDP)',
    'Web Development',
    'Mobile App Development',
    'System Architecture',
    'Technical SEO & GEO',
    'Chuyển đổi số',
  ],
  email: `mailto:${CONTACT_EMAIL}`,
  telephone: '+84845555851',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'VN',
  },
  sameAs: [FACEBOOK_URL, `https://zalo.me/${CONTACT_PHONE}`],
};

const escapeHtml = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;');

const stripHtml = (value = '') => stripEmojis(String(value))
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/\s+/g, ' ')
  .trim();

const htmlToPlainMarkdown = (value = '') => stripEmojis(String(value))
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<details\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/gi, (_, q, a) => `\n- **${stripHtml(q)}**\n  ${stripHtml(a)}\n`)
  .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `\n\n### ${stripHtml(inner)}\n`)
  .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `\n\n#### ${stripHtml(inner)}\n`)
  .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_, inner) => `\n\n**${stripHtml(inner)}**\n`)
  .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner) => `- ${stripHtml(inner)}\n`)
  .replace(/<\/p>/gi, '\n\n')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/tr>/gi, '\n')
  .replace(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi, (_, inner) => `${stripHtml(inner)} | `)
  .replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&amp;/gi, '&')
  .replace(/&rarr;/gi, '→')
  .replace(/&lt;/gi, '<')
  .replace(/&gt;/gi, '>')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const truncate = (value, max = 160) => {
  const clean = stripHtml(value);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
};

const sanitizeContentHtml = (value = '') => {
  let html = sanitizeRichHtml(String(value))
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(["'])[\s\S]*?\1/gi, '')
    .replace(/\s(?:href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\1/gi, '')
    .replace(/\\n/g, '\n');

  const placeholders = [];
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
};

const faqSchema = (url, faqs) => faqs?.length ? {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  '@id': `${url}#faq`,
  mainEntity: faqs.map((item) => ({
    '@type': 'Question',
    name: stripEmojis(item.question),
    acceptedAnswer: { '@type': 'Answer', text: stripEmojis(item.answer) },
  })),
} : null;

const absoluteUrl = (value) => {
  if (!value) return DEFAULT_IMAGE;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith('/') ? '' : '/'}${value}`;
};

const canonicalUrl = (route) => route === '/' ? SITE_URL : `${SITE_URL}${route}`;

const titleWithBrand = (title) => {
  const clean = stripHtml(title);
  const suffix = ` | ${SITE_NAME}`;
  if (clean.length <= 68 && clean.toLocaleLowerCase('vi').includes(SITE_NAME.toLocaleLowerCase('vi'))) return clean;
  const withoutBrand = clean.replace(/\s*[|–-]\s*Nguyễn Trọng Hữu.*$/i, '').trim();
  const available = 68 - suffix.length;
  const shortened = withoutBrand.length > available
    ? withoutBrand.slice(0, available).replace(/\s+\S*$/, '').trim()
    : withoutBrand;
  return `${shortened}${suffix}`;
};

const jsonLd = (value) => JSON.stringify(value).replaceAll('<', '\\u003c');

const breadcrumbSchema = (items) => items?.length ? {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: stripEmojis(item.name),
    item: item.url,
  })),
} : null;

const routeSchema = (page, allPages = []) => {
  const url = canonicalUrl(page.route);
  const image = absoluteUrl(page.image);

  if (page.kind === 'article') {
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: page.rawTitle || page.title,
      description: page.description,
      image,
      url,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      isPartOf: { '@id': `${SITE_URL}/#website` },
      datePublished: page.publishedTime,
      dateModified: page.modifiedTime || page.publishedTime,
      articleSection: page.section,
      ...(page.section ? { keywords: `${page.section}, AI Doanh nghiệp, AI Automation` } : {}),
      wordCount: stripHtml(page.content).split(/\s+/).filter(Boolean).length,
      inLanguage: 'vi-VN',
      author: PERSON_ENTITY,
      publisher: PERSON_ENTITY,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '#tom-tat-nhanh'],
      },
    };
  }

  if (page.kind === 'service') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.rawTitle || page.title,
      description: page.description,
      url,
      image,
      serviceType: page.rawTitle || page.title,
      areaServed: { '@type': 'Country', name: 'Việt Nam' },
      provider: PERSON_ENTITY,
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '#tom-tat-nhanh'],
      },
    };
  }

  if (page.kind === 'project') {
    return {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: page.rawTitle || page.title,
      description: page.description,
      url,
      image,
      creator: PERSON_ENTITY,
      author: PERSON_ENTITY,
      inLanguage: 'vi-VN',
      ...(page.year ? { dateCreated: String(page.year) } : {}),
      ...(page.category ? { about: page.category } : {}),
      ...(Array.isArray(page.techStack) && page.techStack.length ? { keywords: page.techStack.join(', ') } : {}),
    };
  }

  if (page.kind === 'profile') {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      name: page.rawTitle || page.title,
      description: page.description,
      url,
      inLanguage: 'vi-VN',
      mainEntity: PERSON_ENTITY,
    };
  }

  if (page.route === '/services' || page.route === '/projects' || page.route === '/blog') {
    const childPrefix = `${page.route}/`;
    const children = allPages.filter((item) => item.route.startsWith(childPrefix) && item.route !== page.route);
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: page.rawTitle || page.title,
        description: page.description,
        url,
        inLanguage: 'vi-VN',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        author: PERSON_ENTITY,
      },
      ...(children.length ? [{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: page.rawTitle || page.title,
        numberOfItems: children.length,
        itemListElement: children.map((child, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: child.rawTitle || child.title,
          url: canonicalUrl(child.route),
        })),
      }] : []),
    ];
  }

  if (page.route === '/') {
    return [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: 'Nguyen Trong Huu',
        url: SITE_URL,
        description: page.description,
        inLanguage: 'vi-VN',
        publisher: PERSON_ENTITY,
      },
      {
        '@context': 'https://schema.org',
        ...PERSON_ENTITY,
        url: SITE_URL,
      },
    ];
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.rawTitle || page.title,
    description: page.description,
    url,
    inLanguage: 'vi-VN',
    isPartOf: { '@id': `${SITE_URL}/#website` },
  };
};

const buildHead = (page, allPages) => {
  const title = titleWithBrand(page.title);
  const url = canonicalUrl(page.route);
  const image = absoluteUrl(page.image);
  const robots = page.noIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const schemas = page.noIndex
    ? []
    : [routeSchema(page, allPages), breadcrumbSchema(page.breadcrumbs), faqSchema(url, page.faqs)]
        .flat()
        .filter(Boolean);

  return `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(page.description)}" />
    <meta name="author" content="${SITE_NAME}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${url}" />
    ${!page.noIndex ? `<link rel="alternate" hreflang="vi-VN" href="${url}" />\n    <link rel="alternate" hreflang="x-default" href="${url}" />` : ''}
    <meta property="og:type" content="${page.kind === 'article' ? 'article' : 'website'}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="vi_VN" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(page.description)}" />
    <meta property="og:image" content="${escapeHtml(image)}" />
    <meta property="og:image:alt" content="${escapeHtml(title)}" />
    <meta property="og:url" content="${url}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(page.description)}" />
    <meta name="twitter:image" content="${escapeHtml(image)}" />
    ${page.publishedTime ? `<meta property="article:published_time" content="${escapeHtml(page.publishedTime)}" />` : ''}
    ${page.modifiedTime ? `<meta property="article:modified_time" content="${escapeHtml(page.modifiedTime)}" />` : ''}
    ${page.section ? `<meta property="article:section" content="${escapeHtml(page.section)}" />` : ''}
    ${schemas.map((schema) => `<script type="application/ld+json">${jsonLd(schema)}</script>`).join('\n    ')}
  `;
};

const cleanBaseHead = (html) => html
  .replace(/\s*<title>[\s\S]*?<\/title>/gi, '')
  .replace(/\s*<meta\s+(?:name|property)=["'](?:description|author|robots|googlebot|keywords|og:[^"']+|twitter:[^"']+|article:[^"']+)["'][^>]*>/gi, '')
  .replace(/\s*<link\s+rel=["']canonical["'][^>]*>/gi, '')
  .replace(/\s*<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');

const renderCards = (items, label) => {
  const sectionId = `section-${String(label).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`;
  return items.length ? `
  <section aria-labelledby="${sectionId}">
    <h2 id="${sectionId}">${escapeHtml(label)}</h2>
    <ul>${items.map((item) => `<li><a href="${canonicalUrl(item.route)}">${escapeHtml(item.rawTitle || item.title)}</a>${item.description ? ` — ${escapeHtml(item.description)}` : ''}</li>`).join('')}</ul>
  </section>` : '';
};

const staticPageCopy = (route) => ({
  '/': `<h2>Giải pháp tập trung vào hiệu quả vận hành thực tế</h2><p>Nguyễn Trọng Hữu tư vấn, thiết kế kiến trúc hệ thống và trực tiếp triển khai nền tảng Website, Mobile App, Multi-Agent AI và quy trình tự động hóa (MCP, n8n, Make, Google Apps Script) cho doanh nghiệp Việt Nam. Mỗi dự án bắt đầu từ mục tiêu kinh doanh, dữ liệu sạch và cơ chế kiểm soát rủi ro minh bạch.</p><h2>Năng lực cốt lõi</h2><ul><li>Phát triển Website doanh nghiệp cao cấp, Web App quản trị (CRM/PMS/SaaS) và Mobile App đa nền tảng.</li><li>Kiến trúc hệ thống AI Đa Tác Tử (Multi-Agent System), Kho tri thức RAG tiếng Việt và kết nối Model Context Protocol (MCP).</li><li>Tự động hóa vận hành doanh nghiệp, đồng bộ dữ liệu đa kênh (Zalo, Meta, Google Sheets, ERP) và báo cáo thời gian thực.</li><li>Tư vấn chuyển đổi số, Technical SEO &amp; GEO và tối ưu hóa tỷ lệ chuyển đổi (CRO).</li></ul>`,
  '/about': `<h2>Kinh nghiệm và triết lý triển khai</h2><p>Nguyễn Trọng Hữu là chuyên gia tư vấn và kiến tạo giải pháp công nghệ – AI Automation với hơn 5 năm kinh nghiệm kết hợp giữa phát triển phần mềm, kiến trúc dữ liệu và tăng trưởng số. Trọng tâm công việc là chuyển hóa các quy trình thủ công phân mảnh thành hệ thống tinh gọn, bảo mật và đo lường được ROI.</p><h2>Quy trình 4 bước làm việc</h2><ol><li>Khảo sát mục tiêu kinh doanh, điểm nghẽn vận hành và hiện trạng dữ liệu.</li><li>Thiết kế kiến trúc giải pháp, phân quyền bảo mật và lộ trình triển khai rõ KPI.</li><li>Phát triển mô-đun thực chiến, kiểm thử bằng dữ liệu thật và tinh chỉnh hiệu năng.</li><li>Đào tạo đội ngũ nội bộ làm chủ hệ thống, bàn giao tài liệu chuẩn và đồng hành mở rộng.</li></ol><h2>Nền tảng công nghệ sử dụng</h2><p>React, Next.js, TypeScript, Node.js, Supabase, PostgreSQL, Model Context Protocol (MCP), OpenAI/Claude/Gemini API, RAG Architecture, n8n, Make, Google Apps Script, Technical SEO &amp; GEO.</p>`,
  '/services': `<h2>Hệ sinh thái dịch vụ công nghệ &amp; AI Automation</h2><p>Các giải pháp được thiết kế may đo theo quy mô, hạ tầng dữ liệu và đặc thù vận hành của từng doanh nghiệp Việt Nam — từ tự động hóa bảng tính tinh gọn cho SMEs đến kiến trúc Multi-Agent AI và phần mềm quản trị đa tổ chức.</p>`,
  '/projects': `<h2>Tuyển tập dự án &amp; Case Study thực chiến</h2><p>Danh mục dự án tổng hợp các hệ thống Web App, Multi-Tenant SaaS, không gian làm việc AI đa tác tử, CRM 3D và chiến dịch tự động hóa tăng trưởng đã triển khai, trình bày đầy đủ bài toán, kiến trúc giải pháp và kết quả đo lường.</p>`,
  '/blog': `<h2>Phân tích chuyên sâu về AI Agent, Kiến trúc Hệ thống &amp; Tăng trưởng</h2><p>Thư viện bài viết đúc kết từ thực tế xây dựng sản phẩm số, điều phối Multi-Agent qua giao thức MCP, thiết kế kho tri thức RAG, bảo mật dữ liệu doanh nghiệp và tối ưu phễu chuyển đổi.</p>`,
  '/contact': `<h2>Kết nối tư vấn giải pháp cùng Nguyễn Trọng Hữu</h2><p>Email làm việc: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>. Điện thoại &amp; Zalo trực tiếp: <a href="tel:${CONTACT_PHONE}">${CONTACT_PHONE}</a>. Hãy chia sẻ bài toán vận hành, quy trình hiện tại và kết quả mong muốn để nhận đề xuất kiến trúc triển khai sát thực tế nhất.</p>`,
  '/privacy': '<h2>Cam kết bảo mật thông tin</h2><p>Thông tin liên hệ do khách hàng cung cấp qua biểu mẫu tư vấn chỉ được sử dụng để phân tích nhu cầu, phản hồi đề xuất giải pháp và hỗ trợ trong quá trình hợp tác. Dữ liệu tuyệt đối không được bán hoặc chia sẻ trái phép cho bên thứ ba.</p>',
  '/terms': '<h2>Điều khoản sử dụng website</h2><p>Nội dung chuyên môn và hồ sơ dự án trên website phục vụ mục đích cung cấp thông tin tham khảo. Phạm vi kỹ thuật, chi phí, tiến độ và cam kết bảo hành cụ thể của từng dự án được xác lập bằng văn bản đề xuất hoặc hợp đồng riêng giữa hai bên.</p>',
  '/editorial-policy': '<h2>Nguyên tắc biên tập và minh bạch thông tin</h2><p>Toàn bộ bài viết chuyên môn và Case Study trên nguyentronghuu.com do Nguyễn Trọng Hữu trực tiếp biên soạn, kiểm chứng kỹ thuật và chịu trách nhiệm xuất bản. Số liệu kết quả dự án phản ánh phạm vi đo lường thực tế trong bối cảnh triển khai cụ thể; tên khách hàng hoặc dữ liệu nhạy cảm được khái quát hóa theo cam kết bảo mật.</p>',
  '/meta_ads': '<h2>Hệ thống phân tích và vận hành Meta Ads bằng AI Workflow</h2><p>Bộ kỹ năng Meta Ads Analyzer chuẩn hóa quy trình kiểm toán tài khoản quảng cáo, phân tích hiệu suất nhóm quảng cáo và mẫu nội dung, thiết lập tệp dữ liệu khách hàng và kiểm soát rủi ro ngân sách có hệ thống.</p>',
}[route] || '');

const renderSeoContent = (page, allPages) => {
  const heading = stripEmojis(page.rawTitle || page.title);
  if (page.noIndex) return `<main class="seo-static-shell"><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(page.description)}</p></main>`;

  const published = page.publishedTime ? `<time datetime="${escapeHtml(page.publishedTime)}">Xuất bản: ${escapeHtml(String(page.publishedTime).slice(0, 10))}</time>` : '';
  const modified = page.modifiedTime ? `<time datetime="${escapeHtml(page.modifiedTime)}">Cập nhật: ${escapeHtml(String(page.modifiedTime).slice(0, 10))}</time>` : '';
  const byline = page.kind === 'article' ? `<p>Tác giả: <a rel="author" href="${SITE_URL}/about">${SITE_NAME}</a>. ${published} ${modified}</p>` : '';
  const body = page.content ? sanitizeContentHtml(page.content) : staticPageCopy(page.route);
  const techList = Array.isArray(page.techStack) && page.techStack.length
    ? `<p><strong>Công nghệ &amp; Phương pháp:</strong> ${escapeHtml(page.techStack.join(', '))}</p>`
    : '';
  const transparencyNote = page.kind === 'article'
    ? `<aside><strong>Thông tin biên tập:</strong> ${SITE_NAME} chịu trách nhiệm biên tập và kiểm chứng nội dung này. <a href="${SITE_URL}/editorial-policy">Xem nguyên tắc biên tập</a>.</aside>`
    : page.kind === 'project'
      ? `<aside><strong>Phạm vi công bố:</strong> Tên khách hàng hoặc dữ liệu nhạy cảm có thể được khái quát; kết quả định lượng áp dụng trong phạm vi và thời gian nêu trong dự án. <a href="${SITE_URL}/editorial-policy">Xem nguyên tắc công bố</a>.</aside>`
      : '';
  const faqs = page.kind !== 'article' && page.faqs?.length ? `<section aria-labelledby="faq-title"><h2 id="faq-title">Câu hỏi thường gặp</h2>${page.faqs.map((item) => `<details><summary>${escapeHtml(stripEmojis(item.question))}</summary><p>${escapeHtml(stripEmojis(item.answer))}</p></details>`).join('')}</section>` : '';
  const childPrefix = page.route === '/' ? null : `${page.route}/`;
  const children = childPrefix ? allPages.filter((item) => item.route.startsWith(childPrefix) && item.route !== page.route) : [];
  const homeGroups = page.route === '/' ? [
    renderCards(allPages.filter((item) => item.kind === 'service').slice(0, 9), 'Dịch vụ nổi bật'),
    renderCards(allPages.filter((item) => item.kind === 'project').slice(0, 8), 'Dự án tiêu biểu'),
    renderCards(allPages.filter((item) => item.kind === 'article').slice(0, 8), 'Bài viết chuyên sâu'),
  ].join('') : '';
  const listing = renderCards(children, page.route === '/blog' ? 'Danh sách bài viết' : page.route === '/services' ? 'Danh sách dịch vụ' : page.route === '/projects' ? 'Danh sách dự án' : 'Nội dung liên quan');

  return `<main class="seo-static-shell" data-prerendered="true">
    <nav aria-label="Điều hướng chính"><a href="${SITE_URL}">Trang chủ</a> · <a href="${SITE_URL}/about">Giới thiệu</a> · <a href="${SITE_URL}/services">Dịch vụ</a> · <a href="${SITE_URL}/projects">Dự án</a> · <a href="${SITE_URL}/blog">Bài viết</a> · <a href="${SITE_URL}/contact">Liên hệ</a></nav>
    <article><header><h1>${escapeHtml(heading)}</h1><p id="tom-tat-nhanh">${escapeHtml(page.description)}</p>${byline}${techList}</header>${body}${transparencyNote}</article>
    ${faqs}${listing}${homeGroups}
    <footer><p>Nguyễn Trọng Hữu · <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> · <a href="tel:${CONTACT_PHONE}">${CONTACT_PHONE}</a></p></footer>
  </main>`;
};

const renderPage = (baseHtml, page, allPages) => {
  const staticContent = renderSeoContent(page, allPages);
  let html = cleanBaseHead(baseHtml);
  if (page.route !== '/') {
    html = html.replace(/\s*<link[^>]*href="\/avatar\.webp"[^>]*>/i, '');
  }

  return html
    .replace('</head>', `${buildHead(page, allPages)}\n  </head>`)
    .replace(/<!-- Noscript fallback for search engine crawlers -->[\s\S]*?<\/noscript>/i, '')
    .replace('<div id="root"></div>', `<div id="root"><div id="app-loading" aria-hidden="true"><div class="app-loader"><div class="app-loader-ring"></div><div class="app-loader-dot"></div></div></div>${staticContent}</div>`);
};

const staticPages = [
  {
    route: '/',
    title: 'Nguyễn Trọng Hữu | Giải pháp Web, App & AI Automation',
    rawTitle: 'Biến ý tưởng thành Web, App & AI vận hành hiệu quả',
    description: 'Tư vấn và phát triển Web, Mobile App, kiến trúc hệ thống và AI Automation giúp doanh nghiệp tối ưu vận hành và tăng trưởng bền vững.',
  },
  {
    route: '/about',
    title: 'Giới thiệu Nguyễn Trọng Hữu',
    rawTitle: 'Nguyễn Trọng Hữu – Chuyên gia Tư vấn Công nghệ & AI Automation',
    kind: 'profile',
    description: 'Tìm hiểu kinh nghiệm 5+ năm, năng lực kiến trúc hệ thống và quy trình làm việc của Nguyễn Trọng Hữu trong phát triển Web, App và AI Automation.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Giới thiệu', url: `${SITE_URL}/about` }],
  },
  {
    route: '/services',
    title: 'Dịch vụ Web, App & AI Automation',
    rawTitle: 'Giải pháp công nghệ được thiết kế theo bài toán doanh nghiệp',
    description: 'Dịch vụ phát triển Web, Mobile App, Multi-Agent AI Automation, kiến trúc hệ thống và tư vấn chuyển đổi số theo nhu cầu doanh nghiệp.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Dịch vụ', url: `${SITE_URL}/services` }],
  },
  {
    route: '/projects',
    title: 'Dự án Web, App & AI Automation',
    rawTitle: 'Sản phẩm thực, giá trị đo lường được',
    description: 'Tuyển tập Case Study dự án Web App, Multi-Tenant SaaS, hệ sinh thái Multi-Agent AI qua MCP và tự động hóa doanh nghiệp do Nguyễn Trọng Hữu triển khai.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Dự án', url: `${SITE_URL}/projects` }],
  },
  {
    route: '/blog',
    title: 'Blog Công nghệ & AI Automation',
    rawTitle: 'Góc nhìn thực chiến về AI Agent, Kiến trúc Hệ thống & Tăng trưởng',
    description: 'Bài viết chuyên sâu về triển khai AI Agent, giao thức MCP, kho tri thức RAG, phát triển sản phẩm số, bảo mật dữ liệu và tối ưu chuyển đổi.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Bài viết', url: `${SITE_URL}/blog` }],
  },
  {
    route: '/contact',
    title: 'Liên hệ tư vấn giải pháp công nghệ',
    rawTitle: 'Bắt đầu thảo luận về dự án của bạn',
    description: 'Liên hệ Nguyễn Trọng Hữu để tư vấn và triển khai Web, App, phần mềm quản trị hoặc hệ thống AI Automation cho doanh nghiệp.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Liên hệ', url: `${SITE_URL}/contact` }],
  },
  {
    route: '/privacy',
    title: 'Chính sách bảo mật',
    rawTitle: 'Chính sách bảo mật',
    description: 'Chính sách bảo mật thông tin khi bạn truy cập và gửi yêu cầu tư vấn trên nguyentronghuu.com.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Chính sách bảo mật', url: `${SITE_URL}/privacy` }],
  },
  {
    route: '/terms',
    title: 'Điều khoản sử dụng',
    rawTitle: 'Điều khoản sử dụng',
    description: 'Các điều khoản áp dụng khi truy cập nội dung và sử dụng biểu mẫu liên hệ trên nguyentronghuu.com.',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Điều khoản sử dụng', url: `${SITE_URL}/terms` }],
  },
  {
    route: '/editorial-policy',
    title: 'Nguyên tắc biên tập & công bố thông tin',
    rawTitle: 'Nguyên tắc biên tập & công bố thông tin',
    description: 'Cách nội dung, số liệu, ví dụ và case study trên nguyentronghuu.com được biên soạn, kiểm tra và cập nhật.',
    lastmod: '2026-12-15',
    breadcrumbs: [{ name: 'Trang chủ', url: SITE_URL }, { name: 'Nguyên tắc biên tập', url: `${SITE_URL}/editorial-policy` }],
  },
  {
    route: '/meta_ads',
    title: 'Meta Ads Analyzer – AI Workflow Skill',
    rawTitle: 'Meta Ads Analyzer',
    description: 'Bộ AI workflow giúp audit chiến dịch, phân tích creative, thiết lập tệp và đề xuất tối ưu Meta Ads có hệ thống.',
  },
];

const adminRoutes = [
  '/admin', '/admin/login', '/admin/posts', '/admin/posts/new', '/admin/projects',
  '/admin/projects/new', '/admin/services', '/admin/services/new', '/admin/contacts',
  '/admin/email', '/admin/settings',
].map((route) => ({
  route,
  title: 'Quản trị website',
  rawTitle: 'Khu vực quản trị',
  description: 'Khu vực quản trị nội bộ.',
  noIndex: true,
}));

const readEnv = async () => {
  try {
    const source = await readFile(path.resolve('.env'), 'utf8');
    return Object.fromEntries(source.split(/\r?\n/).flatMap((line) => {
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (!match) return [];
      return [[match[1], match[2].trim().replace(/^['"]|['"]$/g, '')]];
    }));
  } catch {
    return {};
  }
};

const fetchTable = async (env, table, query) => {
  const baseUrl = process.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;
  if (!baseUrl || !anonKey) throw new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY');

  const response = await fetch(`${baseUrl}/rest/v1/${table}?${query}`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` },
  });
  if (!response.ok) throw new Error(`${table}: ${response.status}`);
  return response.json();
};

const dynamicPages = async () => {
  const env = await readEnv();
  try {
    const [posts, projects, services] = await Promise.all([
      fetchTable(env, 'posts', 'select=slug,title,seo_title,seo_description,excerpt,content,cover_image,category,created_at,updated_at&status=eq.published&order=created_at.desc'),
      fetchTable(env, 'projects', 'select=slug,title,seo_title,seo_description,content,cover_image,category,client,year,link,tech_stack,created_at,updated_at&status=eq.completed&order=created_at.desc'),
      fetchTable(env, 'services', 'select=slug,title,seo_title,seo_description,description,content,cover_image,created_at,updated_at&status=eq.published&order=created_at.desc'),
    ]);

    const postPages = posts.map((raw) => {
      const rich = ENRICHED_POSTS_BY_SLUG.get(raw.slug);
      const content = sanitizeRichHtml(
        String(raw.content || '').length >= 2000 ? raw.content : (rich?.content || raw.content || '')
      );
      const seoTitle = stripEmojis(raw.seo_title || rich?.seo_title || raw.title);
      const seoDesc = stripEmojis(raw.seo_description || rich?.seo_description || raw.excerpt || rich?.excerpt || `Bài viết ${raw.title} của Nguyễn Trọng Hữu.`);
      const cleanTitle = stripEmojis(raw.title);
      const faqs = extractFaqsFromHtml(content);
      return {
        route: `/blog/${raw.slug}`,
        title: seoTitle,
        rawTitle: cleanTitle,
        description: truncate(seoDesc),
        image: raw.cover_image,
        kind: 'article',
        section: raw.category,
        content,
        ...(faqs.length ? { faqs } : {}),
        publishedTime: raw.created_at,
        modifiedTime: raw.updated_at || raw.created_at,
        lastmod: raw.updated_at || raw.created_at,
        breadcrumbs: [
          { name: 'Trang chủ', url: SITE_URL },
          { name: 'Bài viết', url: `${SITE_URL}/blog` },
          { name: cleanTitle, url: `${SITE_URL}/blog/${raw.slug}` },
        ],
      };
    });

    const projectPages = projects.map((raw) => {
      const rich = ENRICHED_PROJECTS_BY_SLUG.get(raw.slug);
      const content = sanitizeRichHtml(
        String(raw.content || '').length >= 2000 ? raw.content : (rich?.content || raw.content || '')
      );
      const seoTitle = stripEmojis(raw.seo_title || rich?.seo_title || raw.title);
      const seoDesc = stripEmojis(raw.seo_description || rich?.seo_description || `Dự án ${raw.title} do Nguyễn Trọng Hữu triển khai.`);
      const cleanTitle = stripEmojis(raw.title);
      const techStack = Array.isArray(raw.tech_stack) && raw.tech_stack.length > 0
        ? raw.tech_stack
        : (rich?.tech_stack || []);
      return {
        route: `/projects/${raw.slug}`,
        title: seoTitle,
        rawTitle: cleanTitle,
        description: truncate(seoDesc),
        image: raw.cover_image,
        kind: 'project',
        category: raw.category || rich?.category,
        techStack,
        content,
        client: raw.client || rich?.client,
        year: raw.year || rich?.year,
        link: raw.link || rich?.link,
        lastmod: raw.updated_at || raw.created_at,
        breadcrumbs: [
          { name: 'Trang chủ', url: SITE_URL },
          { name: 'Dự án', url: `${SITE_URL}/projects` },
          { name: cleanTitle, url: `${SITE_URL}/projects/${raw.slug}` },
        ],
      };
    });

    const servicePages = services.map((raw) => {
      const cleanTitle = stripEmojis(raw.title);
      return {
        route: `/services/${raw.slug}`,
        title: stripEmojis(raw.seo_title || raw.title),
        rawTitle: cleanTitle,
        description: truncate(stripEmojis(raw.seo_description || raw.description || `Dịch vụ ${cleanTitle} cho doanh nghiệp.`)),
        image: raw.cover_image,
        kind: 'service',
        content: sanitizeRichHtml(raw.content || ''),
        faqs: getServiceFaqs(raw.slug),
        lastmod: raw.updated_at || raw.created_at,
        breadcrumbs: [
          { name: 'Trang chủ', url: SITE_URL },
          { name: 'Dịch vụ', url: `${SITE_URL}/services` },
          { name: cleanTitle, url: `${SITE_URL}/services/${raw.slug}` },
        ],
      };
    });

    return [...postPages, ...projectPages, ...servicePages];
  } catch (error) {
    throw new Error(`SEO prerender could not load published CMS content: ${error.message}`);
  }
};

const outputPath = (route) => route === '/' ? path.join(DIST_DIR, 'index.html') : path.join(DIST_DIR, `${route.slice(1)}.html`);

const writeRoute = async (baseHtml, page, allPages) => {
  const target = outputPath(page.route);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, renderPage(baseHtml, page, allPages), 'utf8');
};

const makeSitemap = (pages) => {
  const urls = pages.filter((page) => !page.noIndex).map((page) => {
    const lastmod = page.lastmod ? `<lastmod>${escapeHtml(String(page.lastmod).slice(0, 10))}</lastmod>` : '';
    return `  <url><loc>${canonicalUrl(page.route)}</loc>${lastmod}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
};

const makeRobotsTxt = () => {
  const agents = [
    '*',
    'Googlebot',
    'Bingbot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'GPTBot',
    'ClaudeBot',
    'PerplexityBot',
    'Google-Extended',
    'Applebot-Extended',
  ];
  const blocks = agents
    .map((ua) => `User-agent: ${ua}\nAllow: /\nDisallow: /admin/\nDisallow: /api/`)
    .join('\n\n');
  return `${blocks}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
};

const makeLlmsTxt = (pages) => {
  const groups = [
    ['Dịch vụ', pages.filter((page) => page.kind === 'service')],
    ['Dự án & Case Study', pages.filter((page) => page.kind === 'project')],
    ['Bài viết chuyên môn', pages.filter((page) => page.kind === 'article')],
  ];
  const sections = groups
    .map(([label, items]) => `## ${label}\n${items.map((page) => `- [${page.rawTitle || page.title}](${canonicalUrl(page.route)}): ${page.description}`).join('\n')}`)
    .join('\n\n');

  return `# ${SITE_NAME}

> Chuyên gia tư vấn và triển khai nền tảng Website, Mobile App, kiến trúc hệ thống Multi-Agent AI (MCP, RAG) và tự động hóa quy trình vận hành cho doanh nghiệp Việt Nam (5+ năm kinh nghiệm thực chiến).

- Hồ sơ & Quy trình làm việc: ${SITE_URL}/about
- Liên hệ tư vấn trực tiếp: ${SITE_URL}/contact (Email: ${CONTACT_EMAIL} | Điện thoại & Zalo: ${CONTACT_PHONE})
- Nguyên tắc biên tập & minh bạch số liệu: ${SITE_URL}/editorial-policy
- Tài liệu toàn văn cho mô hình AI (Full Knowledge Corpus): ${SITE_URL}/llms-full.txt

${sections}
`;
};

const makeLlmsFullTxt = (pages) => {
  const services = pages.filter((p) => p.kind === 'service');
  const projects = pages.filter((p) => p.kind === 'project');
  const articles = pages.filter((p) => p.kind === 'article');

  const formatService = (page) => {
    const faqBlock = page.faqs?.length
      ? `\n\n#### Câu hỏi thường gặp\n${page.faqs.map((f) => `- **${stripEmojis(f.question)}**: ${stripEmojis(f.answer)}`).join('\n')}`
      : '';
    return `## [Dịch vụ] ${page.rawTitle || page.title}\nURL: ${canonicalUrl(page.route)}\nTóm tắt: ${page.description}\n\n${htmlToPlainMarkdown(page.content)}${faqBlock}`;
  };

  const formatProject = (page) => {
    const meta = [
      `URL: ${canonicalUrl(page.route)}`,
      page.category ? `Lĩnh vực: ${page.category}` : '',
      page.client ? `Khách hàng / Hệ thống: ${page.client}` : '',
      page.year ? `Năm: ${page.year}` : '',
      Array.isArray(page.techStack) && page.techStack.length ? `Công nghệ: ${page.techStack.join(', ')}` : '',
      `Tóm tắt: ${page.description}`,
    ].filter(Boolean).join('\n');
    return `## [Case Study Dự án] ${page.rawTitle || page.title}\n${meta}\n\n${htmlToPlainMarkdown(page.content)}`;
  };

  const formatArticle = (page) => {
    const meta = [
      `URL: ${canonicalUrl(page.route)}`,
      page.section ? `Chuyên mục: ${page.section}` : '',
      page.publishedTime ? `Ngày xuất bản: ${String(page.publishedTime).slice(0, 10)}` : '',
      `Tóm tắt: ${page.description}`,
    ].filter(Boolean).join('\n');
    return `## [Bài viết] ${page.rawTitle || page.title}\n${meta}\n\n${htmlToPlainMarkdown(page.content)}`;
  };

  return `# ${SITE_NAME} — Full Knowledge & Case Study Corpus

> Tài liệu toàn văn tổng hợp toàn bộ dịch vụ, hồ sơ dự án (Case Study) và bài viết chuyên sâu trên ${SITE_URL} phục vụ truy xuất chính xác cho công cụ tìm kiếm AI (GEO).
> Tác giả: ${SITE_NAME} | Website: ${SITE_URL} | Email: ${CONTACT_EMAIL} | Điện thoại/Zalo: ${CONTACT_PHONE}

---

# PHẦN 1: HỆ SINH THÁI DỊCH VỤ

${services.map(formatService).join('\n\n---\n\n')}

---

# PHẦN 2: CASE STUDY DỰ ÁN TIÊU BIỂU

${projects.map(formatProject).join('\n\n---\n\n')}

---

# PHẦN 3: THƯ VIỆN BÀI VIẾT CHUYÊN MÔN

${articles.map(formatArticle).join('\n\n---\n\n')}
`;
};

const baseHtml = await readFile(path.join(DIST_DIR, 'index.html'), 'utf8');
const remotePages = await dynamicPages();

const fallbackService = {
  route: '/services/google-sheets-automation',
  title: 'Tự động hóa Google Sheets & Apps Script cho Doanh nghiệp',
  rawTitle: 'Tự động hóa Google Sheets & Apps Script cho Doanh nghiệp',
  description: 'Xây dựng hệ thống tự động hóa vận hành, quản lý đơn hàng, lead và báo cáo bằng Google Apps Script và Google Sheets cho doanh nghiệp.',
  image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1600&auto=format&fit=crop',
  kind: 'service',
  content: '<h2>Tự động hóa Google Sheets và Apps Script là gì?</h2><p>Đây là dịch vụ thiết kế hệ thống vận hành trên Google Sheets, kết hợp Apps Script, webhook và API để tự động thu thập dữ liệu, xử lý nghiệp vụ, gửi thông báo và tạo báo cáo cho doanh nghiệp.</p><h2>Phù hợp với ai?</h2><p>Giải pháp phù hợp với doanh nghiệp vừa và nhỏ đang quản lý lead, đơn hàng, báo cáo hoặc quy trình nội bộ bằng bảng tính và muốn giảm thao tác nhập liệu thủ công.</p>',
  faqs: getServiceFaqs('google-sheets-automation'),
  breadcrumbs: [
    { name: 'Trang chủ', url: SITE_URL },
    { name: 'Dịch vụ', url: `${SITE_URL}/services` },
    { name: 'Google Sheets Automation', url: `${SITE_URL}/services/google-sheets-automation` },
  ],
};

const publicPages = [...staticPages, ...remotePages];
if (!publicPages.some((page) => page.route === fallbackService.route)) publicPages.push(fallbackService);

for (const page of [...publicPages, ...adminRoutes]) await writeRoute(baseHtml, page, publicPages);

const notFoundPage = {
  route: '/404',
  title: 'Không tìm thấy trang',
  rawTitle: 'Không tìm thấy trang',
  description: 'Trang bạn đang tìm không tồn tại hoặc đã được di chuyển.',
  noIndex: true,
};
const robotsTxt = makeRobotsTxt();
await writeFile(path.join(DIST_DIR, '404.html'), renderPage(baseHtml, notFoundPage, publicPages), 'utf8');
await writeFile(path.join(DIST_DIR, 'sitemap.xml'), makeSitemap(publicPages), 'utf8');
await writeFile(path.join(DIST_DIR, 'llms.txt'), makeLlmsTxt(publicPages), 'utf8');
await writeFile(path.join(DIST_DIR, 'llms-full.txt'), makeLlmsFullTxt(publicPages), 'utf8');
await writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');
await writeFile(path.resolve('public/robots.txt'), robotsTxt, 'utf8');

console.log(`Generated SEO & GEO HTML/LLMs corpus for ${publicPages.length} public routes and ${adminRoutes.length} admin routes.`);
