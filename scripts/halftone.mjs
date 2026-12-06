// Photo -> Komputy halftone (dot size follows darkness; with dark=1, follows lightness for navy pages).
// usage: node scripts/halftone.mjs <in> <out.webp> [width=1800] [cell=7] [dark=0] [bg=#hex] [dot=#hex]
import sharp from "sharp";
const [, , input, output, w = "1800", c = "7", dark = "0", bgArg, dotArg] = process.argv;
const DARK = dark === "1";
const [BG, DOT] = [bgArg, dotArg].every(Boolean) ? [bgArg, dotArg] : DARK ? ["#071E33", "#2DD4BF"] : ["#F3FBFA", "#0F766E"];
const W = +w,
  C = +c;
const { data, info } = await sharp(input)
  .resize({ width: W })
  .grayscale()
  .normalise()
  .raw()
  .toBuffer({ resolveWithObject: true });
const H = info.height;
const dots = [];
for (let y = C / 2; y < H; y += C)
  for (let x = (Math.round(y / C) % 2) * (C / 2) + C / 2; x < W; x += C) {
    const lum =
      data[
        Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))
      ] / 255;
    const ink = Math.pow(DARK ? lum : 1 - lum, 1.5);
    const r = Math.sqrt(ink) * C * 0.56; // area ∝ darkness
    if (r > 0.45)
      dots.push(
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}"/>`,
      );
  }
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="${BG}"/><g fill="${DOT}">${dots.join("")}</g></svg>`;
await sharp(Buffer.from(svg)).webp({ quality: 84 }).toFile(output);
console.log("wrote", output, W, "x", H, dots.length, "dots");
