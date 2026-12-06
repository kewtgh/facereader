import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { stdin } from "node:process";
import sharp from "sharp";

const widths = { search: [160, 256, 384], series: [240, 360, 480, 640], feature: [640, 960, 1280] };
const webp = { quality: 81, effort: 4 };
const [source, cache] = process.argv.slice(2);
const chunks = [];
for await (const chunk of stdin) chunks.push(chunk);
const requests = JSON.parse(Buffer.concat(chunks).toString("utf8"));
const destination = path.join(cache, "assets", "thumbnails");
await fs.mkdir(destination, { recursive: true });

async function variants(url, uses) {
  const input = await fs.readFile(path.join(source, url.slice(1)));
  const original = sharp(input);
  const { autoOrient: dimensions } = await original.metadata();
  const items = new Map();
  return Object.fromEntries(await Promise.all(uses.map(async use => {
    const sizes = [...new Set(widths[use].map(width => Math.min(width, dimensions.width)))];
    async function make(width) {
      const settings = width >= 1200 ? { ...webp, quality: 75 } : webp;
      const fingerprint = createHash("sha256").update(JSON.stringify(settings)).update(input).digest("hex").slice(0, 20);
      const name = `${fingerprint}-${width}.webp`;
      const target = path.join(destination, name);
      let height;
      try { ({ height } = await sharp(target).metadata()); }
      catch (error) {
        if (error.code && error.code !== "ENOENT") throw error;
        const { data, info } = await original.clone().autoOrient().resize({ width, withoutEnlargement: true })
          .webp(settings).toBuffer({ resolveWithObject: true });
        const temporary = `${target}.${randomUUID()}.tmp`;
        await fs.writeFile(temporary, data);
        try { await fs.rename(temporary, target); }
        finally { await fs.rm(temporary, { force: true }); }
        height = info.height;
      }
      return { url: `/assets/thumbnails/${name}`, width, height };
    }
    for (const width of sizes) {
      if (!items.has(width)) items.set(width, make(width));
    }
    return [use, await Promise.all(sizes.map(width => items.get(width)))];
  })));
}

const catalog = {};
for (const [url, uses] of Object.entries(requests)) catalog[url] = await variants(url, uses);
process.stdout.write(JSON.stringify(catalog));
