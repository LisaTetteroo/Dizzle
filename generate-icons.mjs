import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512];

await mkdir('public/icons', { recursive: true });

for (const size of sizes) {
    await sharp('public/dizzle-icon.svg')
        .resize(size, size)
        .png()
        .toFile(`public/icons/icon-${size}x${size}.png`);

    console.log(`Generated ${size}x${size} icon`);
}