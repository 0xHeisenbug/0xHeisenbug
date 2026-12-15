import { createRng } from './helpers.mjs';

/**
 * Renders a 2D matrix of intensity levels (0..7) as contribution-style rounded squares.
 */
export function renderPixelMatrix({
  matrix,
  originX = 0,
  originY = 0,
  cellSize = 7,
  gap = 1.5,
  radius = 1.8,
  palette,
  emptyColor,
  renderEmpty = true,
  animate = true,
  delayMode = 'diagonal', // 'diagonal' | 'ltr' | 'row'
  maxDelaySec = 1.8,
  seed = 42
}) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  const step = cellSize + gap;
  const rng = createRng(seed);
  const parts = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const level = matrix[r][c] ?? 0;
      const x = (originX + c * step).toFixed(2);
      const y = (originY + r * step).toFixed(2);

      if (level <= 0) {
        if (renderEmpty) {
          parts.push(
            `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${radius}" fill="${emptyColor}" opacity="0.55" />`
          );
        }
        continue;
      }

      const color = palette[Math.min(level, palette.length - 1)];
      let delay = 0;
      if (animate) {
        if (delayMode === 'ltr') {
          delay = (c / Math.max(1, cols - 1)) * maxDelaySec + rng() * 0.15;
        } else if (delayMode === 'row') {
          delay = (r / Math.max(1, rows - 1)) * maxDelaySec;
        } else {
          delay = ((r + c) / Math.max(1, rows + cols - 2)) * maxDelaySec + rng() * 0.12;
        }
      }

      const cls = animate ? ' class="px-sq"' : '';
      const style = animate ? ` style="animation-delay: ${delay.toFixed(2)}s"` : '';
      parts.push(
        `<rect${cls}${style} x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${radius}" fill="${color}" />`
      );
    }
  }

  return parts.join('\n');
}

/**
 * Renders scattered noise squares behind pixel typography that fade out as the real text illuminates.
 */
export function renderNoiseUnderlay({
  rows,
  cols,
  originX,
  originY,
  cellSize,
  gap,
  radius,
  palette,
  density = 0.24,
  seed = 9001
}) {
  const rng = createRng(seed);
  const step = cellSize + gap;
  const parts = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rng() > density) continue;
      const level = 1 + Math.floor(rng() * 3);
      const x = (originX + c * step).toFixed(2);
      const y = (originY + r * step).toFixed(2);
      const color = palette[Math.min(level, palette.length - 1)];
      parts.push(
        `<rect class="px-noise" x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="${radius}" fill="${color}" />`
      );
    }
  }

  return parts.join('\n');
}

/**
 * Generates a self-contained 40x40 Crimson Cyber geometric pixel emblem (dummy avatar).
 * Does not use any personal photograph or external image.
 */
export function generateCyberDummyMatrix(size = 40) {
  const center = (size - 1) / 2;
  const matrix = [];

  for (let r = 0; r < size; r++) {
    const row = [];
    for (let c = 0; c < size; c++) {
      const dx = c - center;
      const dy = r - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const manhattan = Math.abs(dx) + Math.abs(dy);

      let level = 0;

      // Outer cyber frame corners & circuit traces
      const inBorder = r === 2 || r === size - 3 || c === 2 || c === size - 3;
      const isCorner = (r < 6 || r >= size - 6) && (c < 6 || c >= size - 6);
      if (inBorder && !isCorner && (r + c) % 2 === 0) {
        level = 2;
      }

      // Outer octagonal ring
      if (dist >= 14.5 && dist <= 16.5) {
        level = 3;
      }

      // Inner diamond / cyber core
      if (manhattan <= 13 && manhattan >= 10) {
        level = 5;
      }

      // Stylized cyber visor / "0x" core silhouette
      if (Math.abs(dy) <= 4 && Math.abs(dx) <= 9) {
        if (Math.abs(dy) <= 2 && Math.abs(dx) >= 2 && Math.abs(dx) <= 7) {
          level = 7;
        } else {
          level = 4;
        }
      }

      // Central bright node
      if (dist <= 2.2) {
        level = 6;
      }

      // Subtle circuit diagonals
      if (level === 0 && dist > 8 && dist < 14 && (Math.abs(dx - dy) < 1 || Math.abs(dx + dy) < 1)) {
        level = 2;
      }

      row.push(level);
    }
    matrix.push(row);
  }

  return {
    gridSize: size,
    mode: 'dummy-cyber',
    matrix
  };
}

