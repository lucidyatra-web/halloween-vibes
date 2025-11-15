/**
 * Generate Halloween-themed extension icons with pumpkin motif
 */
import { createCanvas } from 'canvas';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Halloween color palette
const colors = {
  pumpkin: '#FF6A00',      // Pumpkin Orange
  ember: '#FF3B00',        // Ember (darker orange)
  midnight: '#1B0B2E',     // Midnight Purple
  ghostly: '#FDE9FF',      // Ghostly Glow
  poison: '#7AF59A',       // Poison Green
  stem: '#4A7C59'          // Pumpkin stem green
};

function generateIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Create midnight purple background with rounded corners
  const radius = size * 0.2;
  ctx.fillStyle = colors.midnight;
  roundRect(ctx, 0, 0, size, size, radius);
  ctx.fill();

  const centerX = size / 2;
  const centerY = size / 2 + size * 0.05; // Slightly lower for pumpkin
  const pumpkinRadius = size * 0.35;

  // Draw pumpkin body with solid color (better compression)
  ctx.fillStyle = colors.pumpkin;
  ctx.beginPath();
  ctx.arc(centerX, centerY, pumpkinRadius, 0, Math.PI * 2);
  ctx.fill();

  // Add subtle shading on bottom
  ctx.fillStyle = colors.ember;
  ctx.beginPath();
  ctx.arc(centerX, centerY + pumpkinRadius * 0.3, pumpkinRadius * 0.8, 0, Math.PI);
  ctx.fill();

  // Add pumpkin ridges (vertical lines) - only for larger icons
  if (size >= 48) {
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
    ctx.lineWidth = Math.max(1, size * 0.015);
    ctx.lineCap = 'round';

    // Left ridge
    ctx.beginPath();
    ctx.moveTo(centerX - pumpkinRadius * 0.5, centerY - pumpkinRadius * 0.7);
    ctx.quadraticCurveTo(
      centerX - pumpkinRadius * 0.5, centerY,
      centerX - pumpkinRadius * 0.5, centerY + pumpkinRadius * 0.7
    );
    ctx.stroke();

    // Right ridge
    ctx.beginPath();
    ctx.moveTo(centerX + pumpkinRadius * 0.5, centerY - pumpkinRadius * 0.7);
    ctx.quadraticCurveTo(
      centerX + pumpkinRadius * 0.5, centerY,
      centerX + pumpkinRadius * 0.5, centerY + pumpkinRadius * 0.7
    );
    ctx.stroke();
  }

  // Draw pumpkin stem
  const stemWidth = size * 0.08;
  const stemHeight = size * 0.12;
  ctx.fillStyle = colors.stem;
  ctx.beginPath();
  ctx.moveTo(centerX - stemWidth / 2, centerY - pumpkinRadius);
  ctx.lineTo(centerX - stemWidth / 3, centerY - pumpkinRadius - stemHeight);
  ctx.lineTo(centerX + stemWidth / 3, centerY - pumpkinRadius - stemHeight);
  ctx.lineTo(centerX + stemWidth / 2, centerY - pumpkinRadius);
  ctx.closePath();
  ctx.fill();

  // Draw spooky face (jack-o-lantern)
  ctx.fillStyle = colors.midnight;
  
  // Left eye (triangle)
  const eyeSize = size * 0.08;
  ctx.beginPath();
  ctx.moveTo(centerX - pumpkinRadius * 0.4, centerY - eyeSize * 0.5);
  ctx.lineTo(centerX - pumpkinRadius * 0.4 - eyeSize, centerY + eyeSize);
  ctx.lineTo(centerX - pumpkinRadius * 0.4 + eyeSize, centerY + eyeSize);
  ctx.closePath();
  ctx.fill();

  // Right eye (triangle)
  ctx.beginPath();
  ctx.moveTo(centerX + pumpkinRadius * 0.4, centerY - eyeSize * 0.5);
  ctx.lineTo(centerX + pumpkinRadius * 0.4 - eyeSize, centerY + eyeSize);
  ctx.lineTo(centerX + pumpkinRadius * 0.4 + eyeSize, centerY + eyeSize);
  ctx.closePath();
  ctx.fill();

  // Spooky smile (curved)
  ctx.lineWidth = Math.max(2, size * 0.035);
  ctx.strokeStyle = colors.midnight;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(centerX, centerY + pumpkinRadius * 0.2, pumpkinRadius * 0.4, 0.2, Math.PI - 0.2);
  ctx.stroke();

  return canvas;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Generate icons in required sizes
const sizes = [16, 48, 128, 256];
const iconsDir = path.join(__dirname, '..', 'icons');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

sizes.forEach(size => {
  const canvas = generateIcon(size);
  const buffer = canvas.toBuffer('image/png', { compressionLevel: 9 });
  const filename = path.join(iconsDir, `${size}.png`);
  fs.writeFileSync(filename, buffer);
  const fileSizeKB = (buffer.length / 1024).toFixed(2);
  console.log(`✅ Generated ${size}x${size} icon (${fileSizeKB} KB)`);
});

console.log('🎃 All Halloween-themed icons generated successfully!');
