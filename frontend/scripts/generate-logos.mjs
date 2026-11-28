import { readFileSync, writeFileSync } from 'node:fs';
import { deflateSync, inflateSync } from 'node:zlib';

/**
 * Generates the optimised PNG derivatives used by the site from the official master logo.
 *
 * Usage (from the repository root):
 *   node frontend/scripts/generate-logos.mjs
 *
 * Replace `frontend/src/assets/brand/logo-master-1254.png` with a new export and re-run this
 * script whenever the artwork changes. The script trims the flat surround to the emblem's
 * bounding box and bakes in a circular alpha mask (transparent corners), then writes:
 *   frontend/public/logo-{512,192,32}.png + logo.png
 */
const SOURCE = 'frontend/src/assets/brand/logo-master-1254.png';


function decode(path) {
  const b = readFileSync(path);
  const w = b.readUInt32BE(16);
  const h = b.readUInt32BE(20);
  const colorType = b[25];

  let off = 8;
  const idat = [];
  while (off < b.length) {
    const len = b.readUInt32BE(off);
    const type = b.toString('ascii', off + 4, off + 8);
    if (type === 'IDAT') idat.push(b.subarray(off + 8, off + 8 + len));
    off += 12 + len;
    if (type === 'IEND') break;
  }

  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = w * channels;
  const out = Buffer.alloc(h * stride);

  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[y * stride + x - channels] : 0;
      const up = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      let val = line[x];
      if (filter === 1) val += a;
      else if (filter === 2) val += up;
      else if (filter === 3) val += (a + up) >> 1;
      else if (filter === 4) {
        const p = a + up - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - up);
        const pc = Math.abs(p - c);
        val += pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
      }
      out[y * stride + x] = val & 0xff;
    }
  }

  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = out[i * channels];
    rgba[i * 4 + 1] = out[i * channels + 1];
    rgba[i * 4 + 2] = out[i * channels + 2];
    rgba[i * 4 + 3] = channels === 4 ? out[i * channels + 3] : 255;
  }
  return { w, h, rgba };
}

/** Box-filter downscale with premultiplied alpha (no dark fringes). */
function resize(src, sw, sh, dw) {
  const dh = Math.round((sh / sw) * dw);
  const dst = Buffer.alloc(dw * dh * 4);
  const xr = sw / dw;
  const yr = sh / dh;

  for (let y = 0; y < dh; y++) {
    const y0 = Math.floor(y * yr);
    const y1 = Math.min(sh, Math.max(y0 + 1, Math.ceil((y + 1) * yr)));
    for (let x = 0; x < dw; x++) {
      const x0 = Math.floor(x * xr);
      const x1 = Math.min(sw, Math.max(x0 + 1, Math.ceil((x + 1) * xr)));

      let r = 0;
      let g = 0;
      let b = 0;
      let aSum = 0;
      let n = 0;

      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * sw + xx) * 4;
          const a = src[i + 3] / 255;
          r += src[i] * a;
          g += src[i + 1] * a;
          b += src[i + 2] * a;
          aSum += src[i + 3];
          n++;
        }
      }

      const o = (y * dw + x) * 4;
      const avgA = aSum / n;
      if (aSum > 0) {
        dst[o] = Math.min(255, Math.round(r / (aSum / 255)));
        dst[o + 1] = Math.min(255, Math.round(g / (aSum / 255)));
        dst[o + 2] = Math.min(255, Math.round(b / (aSum / 255)));
      }
      dst[o + 3] = Math.round(avgA);
    }
  }
  return { w: dw, h: dh, rgba: dst };
}

/**
 * Trims the flat surround to the emblem's bounding box, keeping the mark centred and the
 * gold ring tangent to the square's edges (so a circular mask crops exactly at the ring).
 */
function trimToEmblem({ w, h, rgba }, threshold = 24) {
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      // Alpha-aware: alpha 0 background counts as empty, otherwise use the brightest channel.
      const luma = rgba[i + 3] === 0 ? 0 : Math.max(rgba[i], rgba[i + 1], rgba[i + 2]);
      if (luma > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < 0) throw new Error('master logo looks blank — nothing brighter than the surround');

  const side = Math.max(maxX - minX + 1, maxY - minY + 1);
  const x0 = Math.round(minX + (maxX - minX + 1) / 2 - side / 2);
  const y0 = Math.round(minY + (maxY - minY + 1) / 2 - side / 2);

  const out = Buffer.alloc(side * side * 4);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const sx = Math.min(w - 1, Math.max(0, x0 + x));
      const sy = Math.min(h - 1, Math.max(0, y0 + y));
      const si = (sy * w + sx) * 4;
      const oi = (y * side + x) * 4;
      out[oi] = rgba[si];
      out[oi + 1] = rgba[si + 1];
      out[oi + 2] = rgba[si + 2];
      out[oi + 3] = rgba[si + 3];
    }
  }

  return { w: side, h: side, rgba: out };
}

/** Fades the square's corners to transparent so every export is a clean disc. */
function maskToCircle({ w, h, rgba }) {
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) / 2 - 0.5;
  const out = Buffer.from(rgba);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const coverage = Math.min(1, Math.max(0, radius + 0.5 - Math.sqrt(dx * dx + dy * dy)));
      const i = (y * w + x) * 4;
      out[i + 3] = Math.round(rgba[i + 3] * coverage);
    }
  }

  return { w, h, rgba: out };
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng({ w, h, rgba }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = w * 4;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const master = decode(SOURCE);
const emblem = trimToEmblem(master);
const disc = maskToCircle(emblem);
console.log(`master: ${master.w}x${master.h} → emblem ${emblem.w}x${emblem.h} (disc-masked)`);

for (const size of [512, 192, 32]) {
  const scaled = resize(disc.rgba, disc.w, disc.h, size);
  const png = encodePng(scaled);
  const target = `frontend/public/logo-${size}.png`;
  writeFileSync(target, png);
  console.log(`${target}: ${scaled.w}x${scaled.h}, ${(png.length / 1024).toFixed(1)} KB`);
}

// Canonical name also points at the 512 build so plain /logo.png works too.
writeFileSync('frontend/public/logo.png', readFileSync('frontend/public/logo-512.png'));
console.log('frontend/public/logo.png written (copy of 512)');
