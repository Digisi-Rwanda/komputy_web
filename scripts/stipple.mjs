// Turn a photo into Komputy blue dot-stipple (transparent PNG/WebP).
// usage: node scripts/stipple.mjs <in> <out.webp> [width] [mode=landscape|portrait] [crop=x,y,w,h as fractions]
import sharp from "sharp";
const [, , input, output, w = "2400", mode = "landscape", crop] = process.argv;
const W = +w;
let img = sharp(input);
if (crop) {
  const m = await img.metadata();
  const [x, y, cw, ch] = crop.split(",").map(Number);
  img = img.extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.round(cw * m.width), height: Math.round(ch * m.height) });
}
const { data: rgb, info } = await img.resize({ width: W }).normalise().sharpen({ sigma: 2 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const H = info.height, out = Buffer.alloc(W * H * 4);
const BLUE = [15, 118, 110]; // brand teal
// seeded PRNG so re-runs are identical
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const cell = mode === "portrait" ? 3 : 4;
for (let y = 0; y < H; y += cell) for (let x = 0; x < W; x += cell) {
  const i = (y * W + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  // sky = bright or clearly blue-dominant: leave empty (landscape only)
  if (mode === "landscape" && lum > 0.66) continue;
  const ink = Math.pow(1 - lum, mode === "portrait" ? 1.1 : 2.2);
  const fade = mode === "landscape" ? Math.min(1, y / (H * 0.25)) : 1; // soften the ridge edge
  if (rnd() > ink * fade * 1.15) continue;
  const rad = cell === 3 ? 1 : 1 + (ink > 0.6 ? 1 : 0);
  for (let dy = 0; dy < rad; dy++) for (let dx = 0; dx < rad; dx++) {
    const o = ((y + dy) * W + x + dx) * 4; if (o >= out.length) continue;
    out[o] = BLUE[0]; out[o + 1] = BLUE[1]; out[o + 2] = BLUE[2];
    out[o + 3] = Math.round(255 * (0.35 + 0.65 * ink));
  }
}
await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 90 }).toFile(output);
console.log("wrote", output, W, "x", H);
