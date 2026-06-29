const fs = require('fs');
const path = require('path');

// Create SVG icons with LinkVault design (bookmark + folder)
const createSvg = (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3498db;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#2980b9;stop-opacity:1" />
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="${size}" height="${size}" fill="url(#grad)"/>

  <!-- Bookmark/folder icon -->
  <g transform="translate(${size * 0.2}, ${size * 0.2}) scale(${0.6})">
    <!-- Folder -->
    <path d="M 10 5 L 25 5 L 30 10 L 50 10 L 50 45 L 10 45 Z" fill="none" stroke="white" stroke-width="3" stroke-linejoin="round"/>
    <!-- Bookmark ribbon -->
    <path d="M 30 15 L 30 35 L 25 30 L 20 35 L 20 15" fill="white" stroke="white" stroke-width="2" stroke-linejoin="round"/>
  </g>
</svg>`;

const sizes = [16, 32, 48, 128];
const outputDir = path.join(__dirname, 'src', 'assets', 'icons');

// Ensure directory exists
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Try to use sharp if available, otherwise save as SVG and inform user
try {
  const sharp = require('sharp');

  sizes.forEach(size => {
    const svg = createSvg(size);
    const outputPath = path.join(outputDir, `icon${size}.png`);

    sharp(Buffer.from(svg))
      .png()
      .toFile(outputPath)
      .then(() => console.log(`✓ Created icon${size}.png`))
      .catch(err => {
        console.log(`⚠ Could not create icon${size}.png with sharp, saving as SVG...`);
        fs.writeFileSync(path.join(outputDir, `icon${size}.svg`), svg);
      });
  });
} catch (err) {
  console.log('sharp not found, saving as SVG files instead...');
  sizes.forEach(size => {
    const svg = createSvg(size);
    const outputPath = path.join(outputDir, `icon${size}.svg`);
    fs.writeFileSync(outputPath, svg);
    console.log(`✓ Created icon${size}.svg`);
  });
}
