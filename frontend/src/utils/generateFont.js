/**
 * Run this script with Node.js to generate the Hebrew font base64 file.
 * Usage: node src/utils/generateFont.js
 * 
 * It downloads Rubik-Regular.ttf from Google Fonts and creates hebrewFont.js
 */
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONT_URL = 'https://fonts.gstatic.com/s/rubik/v28/iJWZBXyIfDnIV5PNhY1KTN7Z-Yh-B4i1UE80V4bVkA.ttf';

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location).then(resolve).catch(reject);
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  console.log('Downloading Rubik font...');
  const buf = await download(FONT_URL);
  const b64 = buf.toString('base64');
  const out = `// Auto-generated Hebrew font (Rubik Regular)\nexport const rubikBase64 = "${b64}";\n`;
  fs.writeFileSync(path.join(__dirname, 'hebrewFont.js'), out);
  console.log(`Done! Font size: ${(buf.length / 1024).toFixed(1)}KB`);
}

main().catch(console.error);
