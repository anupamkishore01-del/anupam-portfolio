// Seamless cloud field for the terminator of a fictional planet.
import sharp from "sharp";
let seed = 801;
const h = Float32Array.from({ length: 65536 }, () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
});
function val(x, y, n) {
  const a = Math.floor(x),
    b = Math.floor(y);
  const k = (i, j) => h[((i & (n - 1)) + Math.imul(9277, j & (n - 1))) & 65535];
  let s = x - a,
    t = y - b;
  s = s * s * (3 - 2 * s);
  t = t * t * (3 - 2 * t);
  return (
    (1 - t) * ((1 - s) * k(a, b) + s * k(a + 1, b)) +
    t * ((1 - s) * k(a, b + 1) + s * k(a + 1, b + 1))
  );
}
function fb(x, y, count = 8) {
  let f = 0,
    v = 0.47,
    n = 8;
  for (let i = 0; i < count; i++) {
    f += val(x * n, y * n, n) * v;
    n *= 2;
    v *= 0.52;
  }
  return f;
}
const size = 1024;
const bytes = Buffer.alloc(size * size * 3);
for (let i = 0; i < size ** 2; i++) {
  const x = (i % size) / size,
    y = Math.floor(i / size) / size;
  const u = x + 0.16 * fb(x + 0.3, y, 5);
  const v = y + 0.11 * fb(x, y + 0.2, 5);
  const clouds = fb(x + 0.19 * fb(u, v, 6), y + 0.19 * fb(v, u, 6));
  const detail = fb(x * 3 + 0.09 * clouds, y * 3 + 0.13 * clouds);
  const value = Math.round(
    Math.max(
      0,
      Math.min(255, 128 + (clouds - 0.48) * 440 + (detail - 0.48) * 115),
    ),
  );
  bytes.fill(value, 3 * i, 3 * i + 3);
}
await sharp(bytes, { raw: { width: size, height: size, channels: 3 } })
  .webp({ quality: 93 })
  .toFile("public/models/weather.webp");
