import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ROOT_DIR = path.resolve(__dirname, '..', '..');
export const PROFILE_DIR = path.join(ROOT_DIR, 'profile');

export function resolveFromRoot(...segments) {
  return path.join(ROOT_DIR, ...segments);
}

export async function ensureDir(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function readJson(filePath) {
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

export async function writeJson(filePath, data) {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function truncate(text, maxLength) {
  const str = String(text ?? '').trim();
  if (str.length <= maxLength) return str;
  return str.slice(0, Math.max(0, maxLength - 3)).trimEnd() + '...';
}

export function formatNumber(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) {
    return '—';
  }
  return new Intl.NumberFormat('en-US').format(Number(num));
}

export function createRng(seed = 1337) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}
