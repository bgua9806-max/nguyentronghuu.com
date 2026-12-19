import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';

function fetchBuffer(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers }, (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        const chunks = [];
        res.on('data', (d) => chunks.push(d));
        res.on('end', () => resolve(Buffer.concat(chunks)));
      })
      .on('error', reject);
  });
}

const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');
const latin1 =
  '\u00A0¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿ';
const viet =
  'ĂăĐđĨĩŨũƠơƯưẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ';
const combining = '\u0300\u0301\u0302\u0303\u0304\u0306\u0308\u0309\u031B\u0323\u0329';
const symbols = '–—‘’“”„•…‰‹›€™₫←↑→↓↔−∕✓✕';

// Also scan every character actually used across src/ and scripts/ to guarantee 100% coverage!
const corpusTxt =
  fs.readFileSync('src/data.ts', 'utf8') +
  fs.readFileSync('src/constants.ts', 'utf8') +
  fs.readFileSync('scripts/prerender-seo.mjs', 'utf8');
const corpusLatinViet = Array.from(new Set(corpusTxt.split('')))
  .filter((ch) => {
    const cp = ch.codePointAt(0) || 0;
    return (
      (cp >= 0x20 && cp <= 0x024f) ||
      (cp >= 0x0300 && cp <= 0x036f) ||
      (cp >= 0x1e00 && cp <= 0x1eff) ||
      (cp >= 0x2000 && cp <= 0x20cf) ||
      (cp >= 0x2190 && cp <= 0x22ff)
    );
  })
  .join('');

const allChars = Array.from(
  new Set((ascii + latin1 + viet + combining + symbols + corpusLatinViet).split(''))
)
  .sort()
  .join('');

console.log('Total unique characters in unified charset:', allChars.length);

const UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

const specs = [
  {
    name: 'inter-unified-vi.woff2',
    query: 'family=Inter:wght@300..800',
  },
  {
    name: 'inter-italic-unified-vi.woff2',
    query: 'family=Inter:ital,wght@1,300..800',
  },
  {
    name: 'playfair-unified-vi.woff2',
    query: 'family=Playfair+Display:wght@400..800',
  },
  {
    name: 'playfair-italic-unified-vi.woff2',
    query: 'family=Playfair+Display:ital,wght@1,400..700',
  },
];

const outDir = path.resolve('public/fonts');
fs.mkdirSync(outDir, { recursive: true });

for (const spec of specs) {
  const cssUrl = `https://fonts.googleapis.com/css2?${spec.query}&display=swap&text=${encodeURIComponent(allChars)}`;
  const css = (await fetchBuffer(cssUrl, { 'User-Agent': UA })).toString('utf8');
  const faceCount = (css.match(/@font-face/g) || []).length;
  const woff2Match = css.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)\s*format\(['"]woff2['"]\)/);
  if (!woff2Match || faceCount !== 1) {
    console.error(`Unexpected CSS for ${spec.name} (faces=${faceCount}):\n`, css);
    process.exit(1);
  }
  const fontBuf = await fetchBuffer(woff2Match[1], { 'User-Agent': UA });
  const declaredSize = fontBuf.readUInt32BE(8);
  if (declaredSize !== fontBuf.length) {
    throw new Error(`WOFF2 header mismatch on ${spec.name}`);
  }
  fs.writeFileSync(path.join(outDir, spec.name), fontBuf);
  console.log(`Built ${spec.name}: ${(fontBuf.length / 1024).toFixed(1)} KB (single atomic WOFF2, faces=${faceCount})`);
}
