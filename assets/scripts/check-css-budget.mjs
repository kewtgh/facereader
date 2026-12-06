import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const maxGzipBytes = 36 * 1024;
const cssDirectory = path.join(process.env.FR_SITE_ROOT || '_site', 'assets/css');
const shared = ['main.css', 'site-components.css'].map(name => fs.readFileSync(path.join(cssDirectory, name)));
const rawBytes = shared.reduce((total, css) => total + css.length, 0);
const gzipBytes = shared.reduce((total, css) => total + zlib.gzipSync(css).length, 0);
const brotliBytes = shared.reduce((total, css) => total + zlib.brotliCompressSync(css).length, 0);

console.log(`Shared CSS bundles: ${rawBytes} raw / ${gzipBytes} gzip / ${brotliBytes} brotli bytes.`);
if (gzipBytes > maxGzipBytes) {
  console.error(`CSS gzip budget exceeded: ${gzipBytes} > ${maxGzipBytes} bytes.`);
  process.exitCode = 1;
}
