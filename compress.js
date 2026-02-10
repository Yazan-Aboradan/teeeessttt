const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const mime = require('mime-types');

const buildDir = path.join(__dirname);

// File types worth compressing
const COMPRESSIBLE = [
  'text/html',
  'text/css',
  'application/javascript',
  'application/json',
  'application/wasm',
  'image/svg+xml'
];

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      walk(fullPath);
      continue;
    }

    const mimeType = mime.lookup(fullPath);
    if (!mimeType || !COMPRESSIBLE.includes(mimeType)) continue;

    // Skip already compressed files
    if (fullPath.endsWith('.br') || fullPath.endsWith('.gz')) continue;

    const content = fs.readFileSync(fullPath);

    // Brotli
    const br = zlib.brotliCompressSync(content, {
      params: {
        [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
      },
    });
    fs.writeFileSync(fullPath + '.br', br);

    // Gzip (fallback)
    const gz = zlib.gzipSync(content, { level: 9 });
    fs.writeFileSync(fullPath + '.gz', gz);

    console.log(`✔ Compressed: ${path.relative(buildDir, fullPath)}`);
  }
}

walk(buildDir);
console.log('🚀 Brotli & Gzip compression complete');
