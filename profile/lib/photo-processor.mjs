import path from 'node:path';
import sharp from 'sharp';
import { clamp, ensureDir, resolveFromRoot, writeJson } from './helpers.mjs';

/**
 * Processes the user's real photograph (read-only) into a 40x40 contribution-style pixel matrix.
 * Never modifies or overwrites the source image.
 */
export async function processPortraitPhoto(config) {
  const sourceRel = config?.photo?.sourcePath ?? 'fotogw/gw.png';
  const generatedRel = config?.photo?.generatedDir ?? 'profile/generated';
  const gridSize = config?.photo?.gridSize ?? 40;

  const sourcePath = resolveFromRoot(sourceRel);
  const generatedDir = resolveFromRoot(generatedRel);
  await ensureDir(generatedDir);

  const image = sharp(sourcePath, { failOn: 'error' });
  const meta = await image.metadata();

  if (!meta.width || !meta.height) {
    throw new Error(`Unable to read image dimensions from ${sourceRel}`);
  }

  const cropCfg = config?.photo?.crop ?? {};
  const procCfg = config?.photo?.processing ?? {};

  const minDim = Math.min(meta.width, meta.height);
  const sizeRatio = clamp(cropCfg.sizeRatio ?? 0.72, 0.25, 1.0);
  const cropSize = Math.round(minDim * sizeRatio);

  const left = clamp(
    Math.round(meta.width * (cropCfg.leftRatio ?? 0.14)),
    0,
    Math.max(0, meta.width - cropSize)
  );
  const top = clamp(
    Math.round(meta.height * (cropCfg.topRatio ?? 0.23)),
    0,
    Math.max(0, meta.height - cropSize)
  );

  const cropWidth = Math.min(cropSize, meta.width - left);
  const cropHeight = Math.min(cropSize, meta.height - top);

  const contrast = procCfg.contrast ?? 1.28;
  const brightness = procCfg.brightness ?? 1.04;
  const gamma = procCfg.gamma ?? 1.05;
  const sharpenSigma = procCfg.sharpenSigma ?? 1.1;

  // Working pipeline on a copy in memory
  const croppedPipeline = sharp(sourcePath)
    .extract({ left, top, width: cropWidth, height: cropHeight })
    .rotate()
    .gamma(gamma)
    .linear(contrast, -(128 * contrast - 128) + (brightness - 1) * 60)
    .sharpen({ sigma: sharpenSigma });

  // Save a 320x320 cropped reference preview
  const cropPreviewPath = path.join(generatedDir, 'portrait-crop.png');
  await croppedPipeline
    .clone()
    .resize(320, 320, { fit: 'cover' })
    .png()
    .toFile(cropPreviewPath);

  // Resize to 40x40 and extract raw RGB + grayscale luminance
  const { data: rawRgb, info } = await croppedPipeline
    .clone()
    .resize(gridSize, gridSize, { fit: 'cover', kernel: sharp.kernel.lanczos3 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Save crisp 40x40 PNG preview
  const smallPreviewPath = path.join(generatedDir, 'portrait-40x40.png');
  await sharp(rawRgb, { raw: { width: info.width, height: info.height, channels: 3 } })
    .resize(320, 320, { kernel: sharp.kernel.nearest })
    .png()
    .toFile(smallPreviewPath);

  // Compute perceptual luminance + local detail enhancement for facial recognition
  const lum = new Float32Array(gridSize * gridSize);
  let minLum = 255;
  let maxLum = 0;

  for (let i = 0; i < gridSize * gridSize; i++) {
    const r = rawRgb[i * 3];
    const g = rawRgb[i * 3 + 1];
    const b = rawRgb[i * 3 + 2];
    // Perceptual luminance (Rec. 709)
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lum[i] = y;
    if (y < minLum) minLum = y;
    if (y > maxLum) maxLum = y;
  }

  // Compute sorted percentiles (5th and 96th) to avoid blown-out lamp or pure black sky skewing
  const sorted = Float32Array.from(lum).sort();
  const pLow = sorted[Math.floor(sorted.length * 0.05)];
  const pHigh = sorted[Math.floor(sorted.length * 0.96)];
  const span = Math.max(1, pHigh - pLow);

  const bgThreshold = procCfg.backgroundThreshold ?? 0.12;
  const matrix = [];

  for (let r = 0; r < gridSize; r++) {
    const row = [];
    for (let c = 0; c < gridSize; c++) {
      const idx = r * gridSize + c;
      const norm = clamp((lum[idx] - pLow) / span, 0, 1);

      // Map normalized luminance to 8 levels (0 = empty background, 1..7 = Crimson Cyber intensities)
      let level = 0;
      if (norm > bgThreshold) {
        const scaled = (norm - bgThreshold) / (1 - bgThreshold);
        level = clamp(Math.ceil(scaled * 7), 1, 7);
      }
      row.push(level);
    }
    matrix.push(row);
  }

  const result = {
    source: sourceRel,
    sourceDimensions: {
      width: meta.width,
      height: meta.height,
      format: meta.format
    },
    crop: { left, top, width: cropWidth, height: cropHeight },
    gridSize,
    levels: 8,
    generatedAt: new Date().toISOString(),
    matrix
  };

  await writeJson(path.join(generatedDir, 'portrait-grid.json'), result);
  return result;
}
