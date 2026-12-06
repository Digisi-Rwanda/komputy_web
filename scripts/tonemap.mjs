// Re-colour an image as a two-tone duotone: shadows -> dark hex, highlights -> light hex.
// usage: node scripts/tonemap.mjs <in> <out.webp> <darkHex> <lightHex>
import sharp from "sharp";
const [, , input, output, dark, light] = process.argv;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const [D, Lt] = [hex(dark), hex(light)];
const { data, info } = await sharp(input).grayscale().normalise().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(info.width * info.height * 3);
for (let i = 0; i < data.length; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = Math.round(D[k] + (Lt[k] - D[k]) * (data[i] / 255));
console.assert(out[0] >= Math.min(D[0], Lt[0]) && out[0] <= Math.max(D[0], Lt[0]), "tone out of range");
await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).webp({ quality: 86 }).toFile(output);
console.log("wrote", output);
