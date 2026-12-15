import * as simpleIcons from 'simple-icons';
import { escapeXml } from './helpers.mjs';

const ICON_CACHE = new Map();

function buildIconIndex() {
  if (ICON_CACHE.size > 0) return;
  for (const key of Object.keys(simpleIcons)) {
    if (!key.startsWith('si')) continue;
    const icon = simpleIcons[key];
    if (icon && icon.slug) {
      ICON_CACHE.set(icon.slug.toLowerCase(), icon);
    }
  }
}

export function getSimpleIcon(slug) {
  if (!slug) return null;
  buildIconIndex();
  return ICON_CACHE.get(String(slug).toLowerCase()) ?? null;
}

const CUSTOM_ICONS = {
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  portfolio:
    'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
  java:
    'M8.851 18.56s-.917.534.653.714c1.902.218 2.874.187 4.969-.211 0 0 .552.346 1.321.646-4.699 2.013-10.633-.118-6.943-1.149M8.276 15.933s-1.028.761.542.924c2.032.209 3.636.227 6.413-.308 0 0 .384.389.987.602-5.679 1.661-12.007.13-7.942-1.218M13.116 11.475c1.158 1.333-.304 2.533-.304 2.533s2.939-1.518 1.589-3.418c-1.261-1.772-2.228-2.652 3.007-5.688 0-.001-8.216 2.051-4.292 6.573M19.33 20.504s.679.559-.747.991c-2.712.822-11.288 1.069-13.669.033-.856-.373.75-.89 1.254-.998.527-.114.828-.093.828-.093-.953-.671-6.156 1.317-2.643 1.887 9.58 1.553 17.462-.7 14.977-1.82M9.292 13.21s-4.362 1.036-1.544 1.412c1.189.159 3.561.123 5.77-.062 1.806-.152 3.618-.477 3.618-.477s-.637.272-1.098.587c-4.429 1.165-12.986.623-10.522-.568 2.082-1.006 3.776-.892 3.776-.892M17.116 17.584c4.503-2.34 2.421-4.589.968-4.285-.355.074-.515.138-.515.138s.132-.207.385-.297c2.875-1.011 5.086 2.981-.928 4.562 0-.001.07-.062.09-.118M14.401 0s2.494 2.494-2.365 6.33c-3.896 3.077-.888 4.832-.001 6.836-2.274-2.053-3.943-3.858-2.824-5.539 1.644-2.469 6.197-3.665 5.19-7.627M9.734 23.924c4.322.277 10.959-.153 11.116-2.198 0 0-.302.775-3.572 1.391-3.688.694-8.239.613-10.937.168 0-.001.553.457 3.393.639',
  axum:
    'M12 2L3 7v10l9 5 9-5V7l-9-5zm0 2.31L18.6 8 12 11.69 5.4 8 12 4.31zM5 9.73l6 3.33v6.63l-6-3.33V9.73zm8 9.96v-6.63l6-3.33v6.63l-6 3.33z'
};

export function renderIconPath(slug, { x = 0, y = 0, size = 20, fill = '#F4F4F5' } = {}) {
  const key = String(slug || '').toLowerCase();
  const customPath = CUSTOM_ICONS[key];
  if (customPath) {
    const scale = size / 24;
    return `<g transform="translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${customPath}" fill="${fill}" /></g>`;
  }
  const icon = getSimpleIcon(slug);
  if (!icon) {
    const r = size * 0.35;
    return `<circle cx="${x + size / 2}" cy="${y + size / 2}" r="${r.toFixed(2)}" fill="none" stroke="${fill}" stroke-width="1.8" />`;
  }
  const scale = size / 24;
  return `<g transform="translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${scale.toFixed(4)})"><path d="${icon.path}" fill="${fill}" /></g>`;
}

export function renderCardFrame({ width, height, theme, title, subtitle = '', tag = '', cardId = 'card' }) {
  const r = 12;
  const cornerLen = 10;
  const cornerOffset = 1;
  const uid = `${cardId}-${theme.name}`;

  const particles = [
    { x: Math.round(width * 0.08), y: Math.round(height * 0.22), cls: 'ambient-particle-a', delay: '0s', size: 3.5 },
    { x: Math.round(width * 0.22), y: Math.round(height * 0.78), cls: 'ambient-particle-b', delay: '0.6s', size: 3 },
    { x: Math.round(width * 0.38), y: Math.round(height * 0.16), cls: 'ambient-particle-a', delay: '1.2s', size: 3.5 },
    { x: Math.round(width * 0.54), y: Math.round(height * 0.84), cls: 'ambient-particle-b', delay: '0.3s', size: 3 },
    { x: Math.round(width * 0.71), y: Math.round(height * 0.20), cls: 'ambient-particle-a', delay: '1.8s', size: 3.5 },
    { x: Math.round(width * 0.85), y: Math.round(height * 0.74), cls: 'ambient-particle-b', delay: '0.9s', size: 3 },
    { x: Math.round(width * 0.94), y: Math.round(height * 0.34), cls: 'ambient-particle-a', delay: '1.5s', size: 3.5 }
  ]
    .map(
      (p) =>
        `<rect class="${p.cls}" style="animation-delay: ${p.delay}" x="${p.x}" y="${p.y}" width="${p.size}" height="${p.size}" rx="1" fill="${theme.accentBright}" />`
    )
    .join('\n  ');

  return `
  <defs>
    <radialGradient id="ambRad-${uid}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.accentPrimary}" stop-opacity="0.95" />
      <stop offset="100%" stop-color="${theme.accentPrimary}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="ambBorder-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.accentBright}" stop-opacity="0" />
      <stop offset="50%" stop-color="${theme.accentBright}" stop-opacity="1" />
      <stop offset="100%" stop-color="${theme.accentBright}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="ambScan-${uid}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.accentBright}" stop-opacity="0" />
      <stop offset="50%" stop-color="${theme.accentBright}" stop-opacity="0.16" />
      <stop offset="100%" stop-color="${theme.accentBright}" stop-opacity="0" />
    </linearGradient>
    <clipPath id="ambTopClip-${uid}">
      <rect x="1" y="1" width="${width - 2}" height="3" rx="1.5" />
    </clipPath>
    <clipPath id="ambCardClip-${uid}">
      <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${r}" />
    </clipPath>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="${r}" fill="${theme.card}" stroke="${theme.border}" stroke-width="1" />
  <ellipse class="ambient-radial" cx="${Math.round(width * 0.52)}" cy="${Math.round(height * 0.48)}" rx="${Math.round(width * 0.40)}" ry="${Math.round(height * 0.46)}" fill="url(#ambRad-${uid})" />
  <g clip-path="url(#ambCardClip-${uid})">
    <rect class="grid-scan" x="0" y="0" width="120" height="${height}" fill="url(#ambScan-${uid})" />
  </g>
  ${particles}
  <rect x="1" y="1" width="${width - 2}" height="3" rx="1.5" fill="${theme.accentPrimary}" opacity="0.65" />
  <g clip-path="url(#ambTopClip-${uid})">
    <rect class="border-light" x="0" y="1" width="200" height="3" fill="url(#ambBorder-${uid})" />
  </g>
  <!-- Subtle corner brackets -->
  <path class="border-pulse" d="M ${cornerOffset} ${cornerOffset + cornerLen} L ${cornerOffset} ${cornerOffset} L ${cornerOffset + cornerLen} ${cornerOffset}" fill="none" stroke="${theme.accentBright}" stroke-width="1.5" />
  <path class="border-pulse" d="M ${width - cornerOffset - cornerLen} ${cornerOffset} L ${width - cornerOffset} ${cornerOffset} L ${width - cornerOffset} ${cornerOffset + cornerLen}" fill="none" stroke="${theme.accentBright}" stroke-width="1.5" />
  ${title ? renderCardHeader({ width, theme, title, subtitle, tag }) : ''}
  `.trim();
}

export function renderCardHeader({ width, theme, title, subtitle = '', tag = '' }) {
  return `
  <g class="card-header">
    <rect x="28" y="24" width="8" height="8" rx="2" fill="${theme.accentPrimary}" />
    <text x="44" y="32" fill="${theme.textPrimary}" font-size="13" font-weight="700" letter-spacing="1.8">${escapeXml(title)}</text>
    ${subtitle ? `<text x="44" y="49" fill="${theme.textSecondary}" font-size="11" font-weight="400">${escapeXml(subtitle)}</text>` : ''}
    ${tag ? `<text x="${width - 28}" y="32" text-anchor="end" fill="${theme.accentBright}" font-size="11" font-weight="600" letter-spacing="1">${escapeXml(tag)}</text>` : ''}
    <line x1="28" y1="58" x2="${width - 28}" y2="58" stroke="${theme.border}" stroke-width="1" />
  </g>
  `.trim();
}

export function wrapSvg({ width, height, theme, fontFamily, styles, body, title, entranceDelaySec = 0.05 }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>
    svg {
      font-family: ${fontFamily};
    }
    text {
      font-family: ${fontFamily};
      dominant-baseline: alphabetic;
    }
    ${styles}
  </style>
  <rect width="${width}" height="${height}" fill="${theme.background}" rx="12" />
  <g class="section-enter" style="animation-delay: ${entranceDelaySec.toFixed(2)}s">
    ${body}
  </g>
</svg>
`;
}
