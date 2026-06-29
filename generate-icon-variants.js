const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// 10 different icon designs
const icons = [
  {
    name: 'icon-blue-bookmark',
    label: '1. Blue Bookmark',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#3498db;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#2980b9;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad1)"/>
      <path d="M ${size*0.25} ${size*0.2} L ${size*0.75} ${size*0.2} L ${size*0.75} ${size*0.75} L ${size*0.5} ${size*0.6} L ${size*0.25} ${size*0.75} Z" fill="white" opacity="0.9"/>
    </svg>`
  },
  {
    name: 'icon-green-chain',
    label: '2. Green Chain Link',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#27ae60;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#1e8449;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad2)"/>
      <circle cx="${size*0.35}" cy="${size*0.5}" r="${size*0.15}" fill="none" stroke="white" stroke-width="${size*0.08}"/>
      <circle cx="${size*0.65}" cy="${size*0.5}" r="${size*0.15}" fill="none" stroke="white" stroke-width="${size*0.08}"/>
      <line x1="${size*0.5}" y1="${size*0.5}" x2="${size*0.5}" y2="${size*0.5}" stroke="white" stroke-width="${size*0.08}"/>
    </svg>`
  },
  {
    name: 'icon-purple-vault',
    label: '3. Purple Vault',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#9b59b6;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#7d3c98;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad3)"/>
      <rect x="${size*0.2}" y="${size*0.25}" width="${size*0.6}" height="${size*0.5}" fill="none" stroke="white" stroke-width="${size*0.05}" rx="${size*0.05}"/>
      <circle cx="${size*0.5}" cy="${size*0.5}" r="${size*0.08}" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-orange-star',
    label: '4. Orange Star',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f39c12;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#e67e22;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad4)"/>
      <polygon points="${size*0.5},${size*0.2} ${size*0.61},${size*0.4} ${size*0.8},${size*0.4} ${size*0.68},${size*0.52} ${size*0.73},${size*0.72} ${size*0.5},${size*0.6} ${size*0.27},${size*0.72} ${size*0.32},${size*0.52} ${size*0.2},${size*0.4} ${size*0.39},${size*0.4}" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-red-heart',
    label: '5. Red Heart',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad5" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#e74c3c;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#c0392b;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad5)"/>
      <path d="M ${size*0.5} ${size*0.75} C ${size*0.25} ${size*0.55} ${size*0.15} ${size*0.4} ${size*0.15} ${size*0.28} C ${size*0.15} ${size*0.15} ${size*0.25} ${size*0.08} ${size*0.35} ${size*0.08} C ${size*0.42} ${size*0.08} ${size*0.5} ${size*0.15} ${size*0.5} ${size*0.15} C ${size*0.5} ${size*0.15} ${size*0.58} ${size*0.08} ${size*0.65} ${size*0.08} C ${size*0.75} ${size*0.08} ${size*0.85} ${size*0.15} ${size*0.85} ${size*0.28} C ${size*0.85} ${size*0.4} ${size*0.75} ${size*0.55} ${size*0.5} ${size*0.75} Z" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-cyan-document',
    label: '6. Cyan Document',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad6" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#1abc9c;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#16a085;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad6)"/>
      <path d="M ${size*0.25} ${size*0.2} L ${size*0.75} ${size*0.2} L ${size*0.75} ${size*0.8} L ${size*0.25} ${size*0.8} Z" fill="none" stroke="white" stroke-width="${size*0.05}" stroke-linejoin="round"/>
      <line x1="${size*0.35}" y1="${size*0.35}" x2="${size*0.65}" y2="${size*0.35}" stroke="white" stroke-width="${size*0.04}"/>
      <line x1="${size*0.35}" y1="${size*0.5}" x2="${size*0.65}" y2="${size*0.5}" stroke="white" stroke-width="${size*0.04}"/>
      <line x1="${size*0.35}" y1="${size*0.65}" x2="${size*0.5}" y2="${size*0.65}" stroke="white" stroke-width="${size*0.04}"/>
    </svg>`
  },
  {
    name: 'icon-pink-pin',
    label: '7. Pink Pin',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad7" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#e91e63;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#c2185b;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad7)"/>
      <circle cx="${size*0.5}" cy="${size*0.4}" r="${size*0.15}" fill="white"/>
      <path d="M ${size*0.5} ${size*0.55} L ${size*0.38} ${size*0.8} L ${size*0.5} ${size*0.7} L ${size*0.62} ${size*0.8} Z" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-yellow-lightbulb',
    label: '8. Yellow Lightbulb',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad8" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#f1c40f;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#f39c12;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad8)"/>
      <circle cx="${size*0.5}" cy="${size*0.35}" r="${size*0.15}" fill="none" stroke="white" stroke-width="${size*0.05}"/>
      <path d="M ${size*0.42} ${size*0.5} L ${size*0.42} ${size*0.65} L ${size*0.58} ${size*0.65} L ${size*0.58} ${size*0.5}" fill="none" stroke="white" stroke-width="${size*0.05}" stroke-linecap="round"/>
      <rect x="${size*0.45}" y="${size*0.68}" width="${size*0.1}" height="${size*0.08}" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-teal-archive',
    label: '9. Teal Archive',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad9" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#16a085;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#117864;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad9)"/>
      <rect x="${size*0.2}" y="${size*0.2}" width="${size*0.6}" height="${size*0.6}" fill="none" stroke="white" stroke-width="${size*0.05}" rx="${size*0.05}"/>
      <line x1="${size*0.2}" y1="${size*0.35}" x2="${size*0.8}" y2="${size*0.35}" stroke="white" stroke-width="${size*0.05}"/>
      <circle cx="${size*0.5}" cy="${size*0.55}" r="${size*0.06}" fill="white"/>
    </svg>`
  },
  {
    name: 'icon-indigo-layers',
    label: '10. Indigo Layers',
    svg: (size) => `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad10" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#4f46e5;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#3730a3;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad10)"/>
      <polygon points="${size*0.5},${size*0.25} ${size*0.8},${size*0.38} ${size*0.5},${size*0.51} ${size*0.2},${size*0.38}" fill="white" opacity="0.8"/>
      <polygon points="${size*0.5},${size*0.45} ${size*0.8},${size*0.58} ${size*0.5},${size*0.71} ${size*0.2},${size*0.58}" fill="white" opacity="0.9"/>
      <polygon points="${size*0.5},${size*0.65} ${size*0.8},${size*0.78} ${size*0.5},${size*0.91} ${size*0.2},${size*0.78}" fill="white"/>
    </svg>`
  }
];

const outputDir = path.join(__dirname, 'icon-variants');

// Create output directory
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

console.log('Generating 10 icon variants...\n');

// Generate all icons
Promise.all(icons.map(async (icon, index) => {
  const svg = icon.svg(128);
  const outputPath = path.join(outputDir, `${icon.name}-128.png`);

  try {
    await sharp(Buffer.from(svg))
      .png()
      .toFile(outputPath);
    console.log(`✓ ${icon.label}`);
  } catch (err) {
    console.error(`✗ Failed to create ${icon.label}: ${err.message}`);
  }
})).then(() => {
  console.log(`\n✅ All icons generated in: ${outputDir}`);
  console.log('\nChoose your favorite icon and let me know the number!');
});
