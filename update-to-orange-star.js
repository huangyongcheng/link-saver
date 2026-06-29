const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const createOrangeStar = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="orangeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#f39c12;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#e67e22;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#orangeGrad)"/>
  <polygon points="${size*0.5},${size*0.2} ${size*0.61},${size*0.4} ${size*0.8},${size*0.4} ${size*0.68},${size*0.52} ${size*0.73},${size*0.72} ${size*0.5},${size*0.6} ${size*0.27},${size*0.72} ${size*0.32},${size*0.52} ${size*0.2},${size*0.4} ${size*0.39},${size*0.4}" fill="white"/>
</svg>`;

const sizes = [16, 32, 48, 128];
const outputDir = path.join(__dirname, 'src', 'assets', 'icons');

console.log('Updating to Orange Star icon...\n');

Promise.all(sizes.map(async (size) => {
  const svg = createOrangeStar(size);
  const outputPath = path.join(outputDir, `icon${size}.png`);

  try {
    await sharp(Buffer.from(svg))
      .png()
      .toFile(outputPath);
    console.log(`✓ Updated icon${size}.png`);
  } catch (err) {
    console.error(`✗ Failed to update icon${size}.png: ${err.message}`);
  }
})).then(() => {
  console.log('\n✅ Orange Star icon updated successfully!');
});
