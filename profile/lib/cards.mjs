import { createRng, escapeXml, formatNumber, truncate } from './helpers.mjs';
import { renderCardFrame, renderIconPath, wrapSvg } from './svg-utils.mjs';
import { buildAnimationStyles } from './animation.mjs';
import { renderNoiseUnderlay, renderPixelMatrix } from './pixel-art.mjs';
import { textToBitmapMatrix } from './typography.mjs';

function getLanguageShade(index, theme) {
  const shades = [
    theme.accentBright,
    theme.accentPrimary,
    theme.textPrimary,
    theme.accentDark,
    theme.textSecondary,
    theme.border
  ];
  return shades[index % shades.length];
}

function allocate100Squares(languages) {
  if (!Array.isArray(languages) || languages.length === 0) return [];
  const top = languages.slice(0, 6);
  const totalPct = top.reduce((s, l) => s + Number(l.percentage || 0), 0);
  if (totalPct <= 0) return [];

  const scaled = top.map((l) => {
    const exact = (Number(l.percentage) / totalPct) * 100;
    return {
      name: l.name,
      percentage: Number(l.percentage),
      floor: Math.floor(exact),
      rem: exact - Math.floor(exact)
    };
  });

  let remaining = 100 - scaled.reduce((s, x) => s + x.floor, 0);
  const byRem = scaled.slice().sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < byRem.length && remaining > 0; i++) {
    byRem[i].floor += 1;
    remaining -= 1;
  }

  return scaled.map((item, idx) => ({
    name: item.name,
    percentage: item.percentage,
    squares: item.floor,
    index: idx
  }));
}

export function renderHeaderCard({ config, theme, portrait }) {
  const { width, height } = config.layout.cards.header;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);

  // Left: 40x40 portrait
  const portraitOriginX = 44;
  const portraitOriginY = 40;
  const portraitCell = 7;
  const portraitGap = 1.5;
  const portraitSize = 40 * (portraitCell + portraitGap) - portraitGap; // 338.5

  const portraitFrame = `
    <rect x="${portraitOriginX - 10}" y="${portraitOriginY - 10}" width="${(portraitSize + 20).toFixed(1)}" height="${(portraitSize + 20).toFixed(1)}" rx="10" fill="${theme.background}" stroke="${theme.border}" stroke-width="1" />
    <text x="${portraitOriginX}" y="${portraitOriginY - 16}" fill="${theme.textSecondary}" font-size="10" font-weight="600" letter-spacing="1.4">ID // 40x40 PIXEL PORTRAIT</text>
  `;

  const portraitSvg = renderPixelMatrix({
    matrix: portrait.matrix,
    originX: portraitOriginX,
    originY: portraitOriginY,
    cellSize: portraitCell,
    gap: portraitGap,
    radius: 1.8,
    palette: theme.heatmap,
    emptyColor: theme.emptySquare,
    renderEmpty: true,
    animate: true,
    delayMode: 'diagonal',
    maxDelaySec: 1.8,
    seed: 101
  });

  // Right: Pixel-art 0xHEISENBUG + Tagline + Bio + Positioning
  const rightX = 426;
  const nameBitmap = textToBitmapMatrix(config.identity.displayName);
  const nameCell = 9.5;
  const nameGap = 2;
  const nameY = 58;

  const noiseSvg = renderNoiseUnderlay({
    rows: nameBitmap.rows,
    cols: nameBitmap.cols,
    originX: rightX,
    originY: nameY,
    cellSize: nameCell,
    gap: nameGap,
    radius: 2,
    palette: theme.heatmap,
    density: 0.25,
    seed: 777
  });

  const nameMatrix = nameBitmap.matrix.map((row) => row.map((v) => (v ? 6 : 0)));
  const nameSvg = renderPixelMatrix({
    matrix: nameMatrix,
    originX: rightX,
    originY: nameY,
    cellSize: nameCell,
    gap: nameGap,
    radius: 2,
    palette: theme.heatmap,
    emptyColor: theme.emptySquare,
    renderEmpty: false,
    animate: true,
    delayMode: 'ltr',
    maxDelaySec: 1.6,
    seed: 202
  });

  const taglineY = 182;
  const bioY = 218;
  const pillsStartY = 258;
  const positioning = config.identity.positioning ?? [];

  // Render positioning pills in 2 rows of 3
  const pillW = 254;
  const pillH = 34;
  const pillGapX = 14;
  const pillGapY = 12;

  const pillsSvg = positioning
    .slice(0, 6)
    .map((label, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const px = rightX + col * (pillW + pillGapX);
      const py = pillsStartY + row * (pillH + pillGapY);
      const delay = (0.8 + idx * 0.12).toFixed(2);
      return `
      <g class="anim-line" style="animation-delay: ${delay}s">
        <rect x="${px}" y="${py}" width="${pillW}" height="${pillH}" rx="6" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
        <rect x="${px + 10}" y="${py + 13}" width="6" height="8" rx="1.5" fill="${theme.accentPrimary}" />
        <text x="${px + 24}" y="${py + 21}" fill="${theme.textPrimary}" font-size="11.5" font-weight="600">${escapeXml(label)}</text>
      </g>`;
    })
    .join('\n');

  const sweepSvg = `
    <defs>
      <linearGradient id="sweepGrad-${theme.name}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${theme.accentBright}" stop-opacity="0" />
        <stop offset="50%" stop-color="${theme.accentBright}" stop-opacity="0.18" />
        <stop offset="100%" stop-color="${theme.accentBright}" stop-opacity="0" />
      </linearGradient>
      <clipPath id="cardClip-${theme.name}">
        <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="12" />
      </clipPath>
    </defs>
    <g clip-path="url(#cardClip-${theme.name})">
      <rect class="anim-sweep" x="0" y="0" width="160" height="${height}" fill="url(#sweepGrad-${theme.name})" />
    </g>
  `;

  const body = `
    ${renderCardFrame({ width, height, theme })}
    ${sweepSvg}
    ${portraitFrame}
    ${portraitSvg}
    <g>
      <text x="${rightX}" y="42" fill="${theme.accentBright}" font-size="11" font-weight="700" letter-spacing="2">@${escapeXml(config.identity.username.toUpperCase())} // CRIMSON CYBER PORTFOLIO</text>
      ${noiseSvg}
      ${nameSvg}
      <text class="anim-line" style="animation-delay: 0.5s" x="${rightX}" y="${taglineY}" fill="${theme.accentBright}" font-size="15" font-weight="700" letter-spacing="2.2">${escapeXml(config.identity.tagline)}</text>
      <text class="anim-line" style="animation-delay: 0.65s" x="${rightX}" y="${bioY}" fill="${theme.textSecondary}" font-size="14" font-weight="400">${escapeXml(config.identity.bio)}</text>
      ${pillsSvg}
      <text class="anim-line" style="animation-delay: 1.4s" x="${rightX}" y="376" fill="${theme.textSecondary}" font-size="11">STATUS: <tspan fill="${theme.accentBright}" font-weight="700">ONLINE</tspan>  |  MODE: <tspan fill="${theme.textPrimary}">AUTONOMOUS ENGINEERING</tspan></text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: `${config.identity.displayName} Header`
  });
}

export function renderAboutCard({ config, theme }) {
  const { width, height } = config.layout.cards.about;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const entries = config.about?.entries ?? [];

  const startY = 92;
  const rowH = 56;
  const lineX = 54;
  const lastY = startY + Math.max(0, entries.length - 1) * rowH;

  const branchLine = entries.length > 1
    ? `<line class="anim-line" style="animation-delay: 0.2s" x1="${lineX}" y1="${startY}" x2="${lineX}" y2="${lastY}" stroke="${theme.accentPrimary}" stroke-width="2.5" stroke-linecap="round" />`
    : '';

  const rowsSvg = entries
    .map((entry, idx) => {
      const y = startY + idx * rowH;
      const delay = (0.3 + idx * 0.25).toFixed(2);
      const isHead = idx === 0;
      const refBadge = entry.ref
        ? `<rect x="158" y="${y - 13}" width="${Math.max(76, entry.ref.length * 7.8 + 16)}" height="20" rx="4" fill="${isHead ? theme.accentPrimary : theme.surface}" stroke="${isHead ? theme.accentBright : theme.border}" stroke-width="1" />
           <text x="166" y="${y + 1}" fill="${isHead ? '#FFFFFF' : theme.textSecondary}" font-size="11" font-weight="700">${escapeXml(entry.ref)}</text>`
        : '';
      const msgX = entry.ref ? 158 + Math.max(76, entry.ref.length * 7.8 + 16) + 16 : 158;

      return `
      <g class="anim-line" style="animation-delay: ${delay}s">
        <rect x="${lineX - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="${isHead ? theme.accentBright : theme.card}" stroke="${theme.accentPrimary}" stroke-width="2.5" />
        <text x="78" y="${y + 4}" fill="${theme.accentBright}" font-size="12.5" font-weight="700">${escapeXml(entry.hash)}</text>
        ${refBadge}
        <text x="${msgX}" y="${y + 4}" fill="${theme.textPrimary}" font-size="13" font-weight="500">${escapeXml(truncate(entry.message, 78))}</text>
        <text x="${width - 36}" y="${y + 4}" text-anchor="end" fill="${theme.textSecondary}" font-size="12" font-weight="600">${escapeXml(entry.date)}</text>
      </g>`;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'ABOUT // GIT LOG --GRAPH',
      tag: 'BRANCH: MAIN'
    })}
    ${branchLine}
    ${rowsSvg}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'About — Git History'
  });
}

export function renderStackCard({ config, theme }) {
  const { width, height } = config.layout.cards.stack;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const stack = config.stack ?? [];

  const cols = 8;
  const tileW = 141;
  const tileH = 104;
  const gapX = 12;
  const gapY = 16;
  const startX = 34;
  const startY = 82;

  const tilesSvg = stack
    .map((item, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const x = startX + col * (tileW + gapX);
      const y = startY + row * (tileH + gapY);
      const delay = (0.12 + idx * 0.08).toFixed(2);
      const iconFill =
        theme.name === 'dark'
          ? (item.colorDark || theme.textPrimary)
          : (item.colorLight || theme.textPrimary);

      return `
      <g class="px-sq" style="animation-delay: ${delay}s">
        <rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
        <rect x="${x + 10}" y="${y + 10}" width="5" height="5" rx="1" fill="${iconFill}" />
        ${renderIconPath(item.slug, { x: x + (tileW - 28) / 2, y: y + 20, size: 28, fill: iconFill })}
        <text x="${x + tileW / 2}" y="${y + 72}" text-anchor="middle" fill="${theme.textPrimary}" font-size="12" font-weight="700">${escapeXml(item.name)}</text>
        <text x="${x + tileW / 2}" y="${y + 90}" text-anchor="middle" fill="${theme.textSecondary}" font-size="10">${escapeXml(item.category)}</text>
      </g>`;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'TECH STACK // MODULES',
      tag: `${stack.length} TOOLS`
    })}
    ${tilesSvg}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Technology Stack'
  });
}

export function renderStatsCard({ config, theme }) {
  const { width, height } = config.layout.cards.stats;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const stats = config?.dummyData?.stats ?? {};
  const demoLabel = stats.label || 'DEMO DATA';

  const metrics = [
    { label: 'REPOS', value: Number(stats.publicRepos ?? 24) },
    { label: 'CONTRIBS', value: Number(stats.totalContributions ?? 1284) },
    { label: 'STARS', value: Number(stats.starsReceived ?? 156) },
    { label: 'PRs', value: Number(stats.pullRequests ?? 42) },
    { label: 'ISSUES', value: Number(stats.issues ?? 18) }
  ];

  const maxLog = Math.max(1, ...metrics.map((m) => Math.log10(m.value + 1)));
  const maxBlocks = 10;
  const blockW = 46;
  const blockH = 11;
  const blockGap = 4;
  const colStep = 110;
  const startX = 68;
  const baseY = 266;

  const towersSvg = metrics
    .map((m, idx) => {
      const cx = startX + idx * colStep;
      const activeBlocks = Math.max(
        m.value > 0 ? 1 : 0,
        Math.round((Math.log10(m.value + 1) / maxLog) * maxBlocks)
      );

      const blocks = [];
      for (let b = 0; b < maxBlocks; b++) {
        const by = baseY - (b + 1) * (blockH + blockGap);
        const isActive = b < activeBlocks;
        const level = Math.min(7, 2 + Math.floor((b / maxBlocks) * 5));
        const fill = isActive ? theme.heatmap[level] : theme.emptySquare;
        const delay = (0.2 + idx * 0.14 + b * 0.05).toFixed(2);
        const cls = isActive ? ' class="px-sq"' : '';
        const st = isActive ? ` style="animation-delay: ${delay}s"` : '';
        blocks.push(
          `<rect${cls}${st} x="${cx - blockW / 2}" y="${by}" width="${blockW}" height="${blockH}" rx="2.5" fill="${fill}" opacity="${isActive ? '1' : '0.45'}" />`
        );
      }

      return `
      <g>
        ${blocks.join('\n')}
        <text x="${cx}" y="${baseY + 24}" text-anchor="middle" fill="${theme.textPrimary}" font-size="14" font-weight="700">${escapeXml(formatNumber(m.value))}</text>
        <text x="${cx}" y="${baseY + 42}" text-anchor="middle" fill="${theme.textSecondary}" font-size="10.5" font-weight="600">${escapeXml(m.label)}</text>
      </g>`;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'GITHUB STATS',
      tag: demoLabel
    })}
    ${towersSvg}
    <text x="${width / 2}" y="324" text-anchor="middle" fill="${theme.textSecondary}" font-size="10.5">LOGARITHMIC PIXEL TOWER SCALE • ${escapeXml(demoLabel)}</text>
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'GitHub Statistics (Demo Data)'
  });
}

export function renderLanguagesCard({ config, theme }) {
  const { width, height } = config.layout.cards.languages;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const langCfg = config?.dummyData?.languages ?? {};
  const demoLabel = langCfg.label || 'DEMO DATA';
  const items = langCfg.items ?? [];
  const allocated = allocate100Squares(items);

  const cells = [];
  for (const lang of allocated) {
    const src = items.find((i) => i.name === lang.name);
    const color =
      theme.name === 'dark'
        ? (src?.colorDark || getLanguageShade(lang.index, theme))
        : (src?.colorLight || getLanguageShade(lang.index, theme));
    for (let i = 0; i < lang.squares; i++) {
      cells.push(color);
    }
  }

  const gridOriginX = 36;
  const gridOriginY = 84;
  const cell = 18;
  const gap = 4;
  const squares = [];

  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const idx = r * 10 + c;
      const x = gridOriginX + c * (cell + gap);
      const y = gridOriginY + r * (cell + gap);
      const fill = cells[idx] ?? theme.emptySquare;
      const active = Boolean(cells[idx]);
      const delay = (0.12 + (r * 10 + c) * 0.015).toFixed(2);
      squares.push(
        `<rect${active ? ` class="px-sq" style="animation-delay: ${delay}s"` : ''} x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}" opacity="${active ? '1' : '0.5'}" />`
      );
    }
  }

  const legendX = 290;
  const legendY = 96;
  const legendSvg = allocated
    .map((lang, idx) => {
      const y = legendY + idx * 34;
      const src = items.find((i) => i.name === lang.name);
      const color =
        theme.name === 'dark'
          ? (src?.colorDark || getLanguageShade(lang.index, theme))
          : (src?.colorLight || getLanguageShade(lang.index, theme));
      return `
      <g class="anim-line" style="animation-delay: ${(0.3 + idx * 0.12).toFixed(2)}s">
        <rect x="${legendX}" y="${y - 10}" width="12" height="12" rx="3" fill="${color}" />
        <text x="${legendX + 20}" y="${y}" fill="${theme.textPrimary}" font-size="12.5" font-weight="600">${escapeXml(truncate(lang.name, 16))}</text>
        <text x="${width - 34}" y="${y}" text-anchor="end" fill="${theme.textSecondary}" font-size="12" font-weight="600">${lang.percentage.toFixed(0)}%</text>
      </g>`;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'LANGUAGES // 10x10',
      tag: `${demoLabel} • 1 SQ = 1%`
    })}
    ${squares.join('\n')}
    ${legendSvg}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Programming Languages (Demo Data)'
  });
}

export function renderStreakCard({ config, theme }) {
  const { width, height } = config.layout.cards.streak;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);

  const streakCfg = config?.dummyData?.streak ?? {};
  const demoLabel = streakCfg.label || 'DEMO DATA';
  const totalStr = formatNumber(streakCfg.totalContributions ?? 1284);
  const curDays = Number(streakCfg.currentStreak ?? 12);
  const longDays = Number(streakCfg.longestStreak ?? 37);

  const statBoxes = [
    { label: 'TOTAL CONTRIBUTIONS', val: totalStr, sub: '53 weeks (demo)', x: 36 },
    { label: 'CURRENT STREAK', val: `${curDays} days`, sub: streakCfg.currentStreakLabel || 'Active demo run', x: 440 },
    { label: 'LONGEST STREAK', val: `${longDays} days`, sub: streakCfg.longestStreakLabel || 'Peak demo run', x: 844 }
  ]
    .map(
      (b) => `
    <g>
      <rect x="${b.x}" y="76" width="400" height="72" rx="8" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
      <text x="${b.x + 18}" y="99" fill="${theme.textSecondary}" font-size="10.5" font-weight="600" letter-spacing="1">${escapeXml(b.label)}</text>
      <text x="${b.x + 18}" y="130" fill="${theme.accentBright}" font-size="22" font-weight="700">${escapeXml(b.val)}</text>
      <text x="${b.x + 382}" y="130" text-anchor="end" fill="${theme.textSecondary}" font-size="10.5">${escapeXml(b.sub)}</text>
    </g>`
    )
    .join('\n');

  // Generate natural, varied 53x7 contribution heatmap
  const totalDays = 53 * 7;
  const rng = createRng(202604);
  const levels = new Array(totalDays).fill(0);

  for (let i = 0; i < totalDays; i++) {
    const dayOfWeek = i % 7;
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const wave = 0.5 + 0.35 * Math.sin(i / 24);
    const r = rng();
    const activeProb = (isWeekend ? 0.38 : 0.72) * wave;
    if (r < activeProb) {
      const intensity = rng();
      if (intensity < 0.35) levels[i] = 2;
      else if (intensity < 0.65) levels[i] = 4;
      else if (intensity < 0.88) levels[i] = 6;
      else levels[i] = 7;
    } else {
      levels[i] = 0;
    }
  }

  // Embed exact 37-day longest streak in mid-year (days 150..186)
  const longestStartIdx = 150;
  const longestEndIdx = longestStartIdx + longDays - 1;
  for (let i = longestStartIdx; i <= longestEndIdx; i++) {
    levels[i] = Math.max(4, levels[i] || 5);
  }

  // Embed exact 12-day current streak at the end of the calendar
  const currentStartIdx = totalDays - curDays;
  for (let i = currentStartIdx; i < totalDays; i++) {
    levels[i] = Math.max(4, levels[i] || 6);
  }

  const gridX = 40;
  const gridY = 172;
  const cell = 17;
  const gap = 5.5;
  const gridSquares = [];

  for (let w = 0; w < 53; w++) {
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      const lvl = levels[idx];
      const x = (gridX + w * (cell + gap)).toFixed(1);
      const y = (gridY + d * (cell + gap)).toFixed(1);
      const inLongest = idx >= longestStartIdx && idx <= longestEndIdx;
      const fill = lvl === 0 ? theme.emptySquare : theme.heatmap[lvl];
      const stroke = inLongest ? ` stroke="${theme.textPrimary}" stroke-width="1.1"` : '';
      const delay = (0.1 + (w / 53) * 1.4).toFixed(2);
      const cls = lvl > 0 ? ` class="px-sq" style="animation-delay: ${delay}s"` : '';
      gridSquares.push(
        `<rect${cls} x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${fill}"${stroke} opacity="${lvl === 0 ? '0.55' : '1'}" />`
      );
    }
  }

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'CONTRIBUTION STREAK // 53W MATRIX',
      tag: demoLabel
    })}
    ${statBoxes}
    ${gridSquares.join('\n')}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Contribution Streak Calendar (Demo Data)'
  });
}

function renderProjectVisual(type, x, y, theme) {
  const box = `<rect x="${x}" y="${y}" width="84" height="84" rx="8" fill="${theme.background}" stroke="${theme.border}" stroke-width="1" />`;

  if (type === 'neural') {
    return `
      ${box}
      <line x1="${x + 20}" y1="${y + 24}" x2="${x + 42}" y2="${y + 42}" stroke="${theme.accentPrimary}" stroke-width="1.5" opacity="0.75" />
      <line x1="${x + 20}" y1="${y + 60}" x2="${x + 42}" y2="${y + 42}" stroke="${theme.accentPrimary}" stroke-width="1.5" opacity="0.75" />
      <line x1="${x + 42}" y1="${y + 42}" x2="${x + 64}" y2="${y + 24}" stroke="${theme.accentBright}" stroke-width="1.5" />
      <line x1="${x + 42}" y1="${y + 42}" x2="${x + 64}" y2="${y + 60}" stroke="${theme.accentBright}" stroke-width="1.5" />
      <circle cx="${x + 20}" cy="${y + 24}" r="4.5" fill="${theme.textSecondary}" />
      <circle cx="${x + 20}" cy="${y + 60}" r="4.5" fill="${theme.textSecondary}" />
      <circle cx="${x + 42}" cy="${y + 42}" r="7" fill="${theme.accentBright}" />
      <circle cx="${x + 64}" cy="${y + 24}" r="4.5" fill="${theme.accentPrimary}" />
      <circle cx="${x + 64}" cy="${y + 60}" r="4.5" fill="${theme.accentPrimary}" />
    `;
  }

  if (type === 'terminal') {
    return `
      ${box}
      <rect x="${x + 12}" y="${y + 14}" width="60" height="56" rx="4" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
      <circle cx="${x + 19}" cy="${y + 21}" r="2" fill="${theme.accentBright}" />
      <circle cx="${x + 26}" cy="${y + 21}" r="2" fill="${theme.textSecondary}" />
      <rect x="${x + 18}" y="${y + 30}" width="32" height="4" rx="1.5" fill="${theme.accentPrimary}" />
      <rect x="${x + 18}" y="${y + 40}" width="46" height="4" rx="1.5" fill="${theme.textSecondary}" opacity="0.7" />
      <rect x="${x + 18}" y="${y + 50}" width="24" height="4" rx="1.5" fill="${theme.accentBright}" />
      <rect x="${x + 18}" y="${y + 60}" width="38" height="4" rx="1.5" fill="${theme.textSecondary}" opacity="0.5" />
    `;
  }

  if (type === 'mobile') {
    return `
      ${box}
      <rect x="${x + 24}" y="${y + 10}" width="36" height="64" rx="6" fill="${theme.surface}" stroke="${theme.accentPrimary}" stroke-width="1.5" />
      <rect x="${x + 36}" y="${y + 14}" width="12" height="2.5" rx="1" fill="${theme.textSecondary}" />
      <rect x="${x + 29}" y="${y + 22}" width="26" height="16" rx="3" fill="${theme.accentPrimary}" opacity="0.85" />
      <rect x="${x + 29}" y="${y + 42}" width="12" height="12" rx="2" fill="${theme.accentBright}" />
      <rect x="${x + 43}" y="${y + 42}" width="12" height="12" rx="2" fill="${theme.textSecondary}" opacity="0.6" />
      <rect x="${x + 34}" y="${y + 64}" width="16" height="3" rx="1.5" fill="${theme.textPrimary}" opacity="0.7" />
    `;
  }

  if (type === 'server') {
    return `
      ${box}
      <rect x="${x + 14}" y="${y + 14}" width="56" height="14" rx="3" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
      <rect x="${x + 14}" y="${y + 35}" width="56" height="14" rx="3" fill="${theme.surface}" stroke="${theme.accentPrimary}" stroke-width="1.2" />
      <rect x="${x + 14}" y="${y + 56}" width="56" height="14" rx="3" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
      <circle cx="${x + 22}" cy="${y + 21}" r="2.5" fill="${theme.accentBright}" />
      <circle cx="${x + 22}" cy="${y + 42}" r="2.5" fill="${theme.accentBright}" />
      <circle cx="${x + 22}" cy="${y + 63}" r="2.5" fill="${theme.textSecondary}" />
      <rect x="${x + 32}" y="${y + 19.5}" width="30" height="3" rx="1" fill="${theme.textSecondary}" opacity="0.7" />
      <rect x="${x + 32}" y="${y + 40.5}" width="30" height="3" rx="1" fill="${theme.accentBright}" />
      <rect x="${x + 32}" y="${y + 61.5}" width="30" height="3" rx="1" fill="${theme.textSecondary}" opacity="0.5" />
    `;
  }

  // pixel-ai
  const cells = [];
  const pattern = [
    1, 0, 1, 0, 1,
    0, 1, 1, 1, 0,
    1, 1, 2, 1, 1,
    0, 1, 1, 1, 0,
    1, 0, 1, 0, 1
  ];
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const val = pattern[r * 5 + c];
      const fill = val === 2 ? theme.accentBright : val === 1 ? theme.accentPrimary : theme.emptySquare;
      cells.push(
        `<rect x="${x + 15 + c * 11}" y="${y + 15 + r * 11}" width="9" height="9" rx="2" fill="${fill}" opacity="${val ? '1' : '0.45'}" />`
      );
    }
  }
  return `${box}${cells.join('')}`;
}

export function renderProjectsCard({ config, theme }) {
  const { width, height } = config.layout.cards.projects;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const demoLabel = config?.projects?.label || 'CONCEPT PROJECTS';
  const repos = (config?.projects?.dummy ?? []).slice(0, 5);

  const halfW = 594;
  const fullW = 1212;
  const cardH = 144;
  const gapX = 24;
  const gapY = 20;
  const startX = 34;
  const startY = 82;

  const contentSvg = repos
    .map((repo, idx) => {
      const isFullRow = idx === 4;
      const col = isFullRow ? 0 : idx % 2;
      const row = isFullRow ? 2 : Math.floor(idx / 2);
      const x = startX + col * (halfW + gapX);
      const y = startY + row * (cardH + gapY);
      const cardW = isFullRow ? fullW : halfW;
      const delay = (0.18 + idx * 0.14).toFixed(2);
      const stack = (repo.stack ?? []).slice(0, 4);

      const textX = x + 120;
      const maxDesc = isFullRow ? 110 : 56;

      const tagsSvg = stack
        .map((t, tIdx) => {
          const tx = textX + tIdx * 96;
          return `
          <rect x="${tx}" y="${y + 104}" width="88" height="22" rx="4" fill="${theme.card}" stroke="${theme.border}" stroke-width="1" />
          <text x="${tx + 44}" y="${y + 119}" text-anchor="middle" fill="${theme.textSecondary}" font-size="10" font-weight="600">${escapeXml(truncate(t, 11))}</text>`;
        })
        .join('\n');

      return `
        <g class="anim-line" style="animation-delay: ${delay}s">
          <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="10" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />
          ${renderProjectVisual(repo.visual, x + 18, y + 30, theme)}
          <text x="${textX}" y="${y + 34}" fill="${theme.accentBright}" font-size="11" font-weight="700" letter-spacing="1">${escapeXml(repo.code || `0${idx + 1}`)} // ${escapeXml(repo.category || 'CONCEPT')}</text>
          <text x="${textX}" y="${y + 58}" fill="${theme.textPrimary}" font-size="16" font-weight="700">${escapeXml(repo.name)}</text>
          <text x="${x + cardW - 18}" y="${y + 34}" text-anchor="end" fill="${theme.textSecondary}" font-size="10.5" font-weight="600">CONCEPT</text>
          <text x="${textX}" y="${y + 84}" fill="${theme.textSecondary}" font-size="12">${escapeXml(truncate(repo.description || '', maxDesc))}</text>
          ${tagsSvg}
        </g>
      `;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'FEATURED PROJECTS',
      tag: demoLabel
    })}
    ${contentSvg}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Featured Concept Projects'
  });
}

export function renderLinksCard({ config, theme }) {
  const { width, height } = config.layout.cards.links;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);
  const social = (config.social ?? []).slice(0, 5);

  const count = Math.max(1, social.length);
  const gap = 18;
  const marginX = 36;
  const btnW = (width - marginX * 2 - gap * (count - 1)) / count;
  const btnH = 60;
  const y = 72;

  const buttonsSvg = social
    .map((item, idx) => {
      const x = marginX + idx * (btnW + gap);
      const hasUrl = Boolean(item.url && item.url.trim());
      const delay = (0.15 + idx * 0.1).toFixed(2);
      const subText = hasUrl ? (item.handle || item.url) : 'NOT CONFIGURED';

      const inner = `
        <g class="anim-line" style="animation-delay: ${delay}s">
          <rect x="${x.toFixed(1)}" y="${y}" width="${btnW.toFixed(1)}" height="${btnH}" rx="8" fill="${theme.surface}" stroke="${hasUrl ? theme.accentPrimary : theme.border}" stroke-width="${hasUrl ? '1.3' : '1'}" opacity="${hasUrl ? '1' : '0.65'}" />
          ${renderIconPath(item.slug, { x: x + 16, y: y + 18, size: 24, fill: hasUrl ? theme.accentBright : theme.textSecondary })}
          <text x="${(x + 50).toFixed(1)}" y="${y + 27}" fill="${theme.textPrimary}" font-size="13" font-weight="700">${escapeXml(item.label)}</text>
          <text x="${(x + 50).toFixed(1)}" y="${y + 45}" fill="${theme.textSecondary}" font-size="10.5">${escapeXml(truncate(subText, 20))}</text>
        </g>
      `;

      return hasUrl ? `<a href="${escapeXml(item.url)}" target="_blank">${inner}</a>` : inner;
    })
    .join('\n');

  const body = `
    ${renderCardFrame({
      width,
      height,
      theme,
      title: 'CONNECT // LINKS',
      tag: 'VERIFIED'
    })}
    ${buttonsSvg}
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Social Links'
  });
}

export function renderFooterCard({ config, theme }) {
  const { width, height } = config.layout.cards.footer;
  const fontFamily = config.typography.fontFamily;
  const styles = buildAnimationStyles(config);

  const squaresCount = 24;
  const sqSize = 14;
  const sqGap = 5;
  const barX = 360;
  const barY = 53;

  const progressSquares = Array.from({ length: squaresCount }, (_, i) => {
    const x = barX + i * (sqSize + sqGap);
    const delay = (0.15 + i * 0.06).toFixed(2);
    const level = Math.min(7, 2 + Math.floor((i / squaresCount) * 5));
    return `<rect class="px-sq" style="animation-delay: ${delay}s" x="${x}" y="${barY}" width="${sqSize}" height="${sqSize}" rx="3" fill="${theme.heatmap[level]}" />`;
  }).join('\n');

  const body = `
    ${renderCardFrame({ width, height, theme })}
    <text x="36" y="65" fill="${theme.accentBright}" font-size="14" font-weight="700">&gt; git push origin main</text>
    ${progressSquares}
    <text class="anim-line" style="animation-delay: 1.65s" x="${width - 36}" y="65" text-anchor="end" fill="${theme.textPrimary}" font-size="13.5" font-weight="700">Everything up-to-date</text>
  `;

  return wrapSvg({
    width,
    height,
    theme,
    fontFamily,
    styles,
    body,
    title: 'Terminal Footer'
  });
}
