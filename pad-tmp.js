const sharp = require('sharp');
async function pad(src, out, isPng) {
  const m = await sharp(src).metadata();
  const targetH = Math.round(m.width / 0.75); // 3:4 portrait
  const extra = targetH - m.height;
  const top = Math.floor(extra / 2), bottom = extra - top;
  let p = sharp(src).extend({ top, bottom, left: 0, right: 0, background: { r: 255, g: 255, b: 255, alpha: 1 } });
  p = isPng ? p.png() : p.jpeg({ quality: 92 });
  await p.toFile(out);
  console.log('wrote', out, m.width + 'x' + targetH);
}
(async () => {
  await pad('public/images/products/thermal-shirt-1.jpg', process.argv[2], false);
})();
