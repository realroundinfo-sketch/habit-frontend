// Simple script to create placeholder PNG icons
// These are minimal valid PNGs with the right dimensions

const fs = require('fs');
const path = require('path');

// Create a minimal 1x1 PNG and we'll rely on the SVG + manifest
// For production, replace these with proper icons generated from icons/generate-icons.html

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = path.join(__dirname, '..', 'public', 'icons');

// Minimal PNG file (blue square)
function createMinimalPNG(size) {
  // PNG header
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function crc32(buf) {
    let c = 0xFFFFFFFF;
    const table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let t = n;
      for (let k = 0; k < 8; k++) t = (t & 1) ? (0xEDB88320 ^ (t >>> 1)) : (t >>> 1);
      table[n] = t;
    }
    for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const typeB = Buffer.from(type);
    const crcB = Buffer.alloc(4);
    crcB.writeUInt32BE(crc32(Buffer.concat([typeB, data])));
    return Buffer.concat([len, typeB, data, crcB]);
  }

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // IDAT - create raw image data (blue square with dark gradient)
  const rawRows = [];
  for (let y = 0; y < size; y++) {
    const row = [0]; // filter byte
    for (let x = 0; x < size; x++) {
      const cx = x - size/2, cy = y - size/2;
      const dist = Math.sqrt(cx*cx + cy*cy) / (size * 0.7);
      const r = Math.round(Math.max(0, 10 - dist * 10));
      const g = Math.round(Math.max(0, 30 + (1-dist) * 100));
      const b = Math.round(Math.max(0, 60 + (1-dist) * 190));
      row.push(r, g, b);
    }
    rawRows.push(Buffer.from(row));
  }
  const rawData = Buffer.concat(rawRows);

  // Compress with zlib
  const zlib = require('zlib');
  const compressed = zlib.deflateSync(rawData);

  // IEND
  const iend = Buffer.alloc(0);

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', iend),
  ]);
}

sizes.forEach(size => {
  const png = createMinimalPNG(size);
  const filePath = path.join(iconsDir, `icon-${size}.png`);
  fs.writeFileSync(filePath, png);
  console.log(`Created ${filePath} (${png.length} bytes)`);
});

console.log('All icons generated!');
