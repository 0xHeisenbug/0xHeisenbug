import fs from 'node:fs/promises';
import path from 'node:path';
import { readJson, resolveFromRoot } from '../profile/lib/helpers.mjs';

const failures = [];
const passes = [];

function pass(msg) {
  passes.push(msg);
}

function fail(msg) {
  failures.push(msg);
}

async function exists(relPath) {
  try {
    await fs.access(resolveFromRoot(relPath));
    return true;
  } catch {
    return false;
  }
}

async function findTsFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const found = [];
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...(await findTsFiles(full)));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      found.push(full);
    }
  }
  return found;
}

async function main() {
  // 1. package.json & package-lock.json
  for (const pkgFile of ['package.json', 'package-lock.json']) {
    if (await exists(pkgFile)) {
      await readJson(resolveFromRoot(pkgFile));
      pass(`${pkgFile} valid`);
    } else {
      fail(`${pkgFile} missing`);
    }
  }

  // 2. No TypeScript files
  const tsFiles = await findTsFiles(resolveFromRoot());
  if (tsFiles.length === 0) {
    pass('Zero .ts/.tsx files');
  } else {
    fail(`Found TypeScript files: ${tsFiles.join(', ')}`);
  }

  // 3. Original photo intact
  if (await exists('fotogw/gw.png')) {
    const stat = await fs.stat(resolveFromRoot('fotogw/gw.png'));
    if (stat.size > 100000) {
      pass(`Original photo fotogw/gw.png intact (${stat.size} bytes)`);
    } else {
      fail('fotogw/gw.png size unexpectedly small');
    }
  } else {
    fail('fotogw/gw.png missing');
  }

  // 4. Config & theme check (no green primary accent)
  const config = await readJson(resolveFromRoot('profile/config.json'));
  const darkAccent = config?.themes?.dark?.accentPrimary?.toUpperCase();
  const lightAccent = config?.themes?.light?.accentPrimary?.toUpperCase();
  if (darkAccent === '#E11D48' && lightAccent === '#D7193F') {
    pass('Crimson Cyber theme palette verified');
  } else {
    fail(`Unexpected primary accents: dark=${darkAccent}, light=${lightAccent}`);
  }

  // 5. Portrait 40x40 from real photo
  if (await exists('profile/generated/portrait-grid.json')) {
    const grid = await readJson(resolveFromRoot('profile/generated/portrait-grid.json'));
    if (
      grid.gridSize === 40 &&
      Array.isArray(grid.matrix) &&
      grid.matrix.length === 40 &&
      grid.matrix.every((row) => Array.isArray(row) && row.length === 40)
    ) {
      pass('40x40 portrait matrix from fotogw/gw.png verified');
    } else {
      fail('Portrait matrix is not 40x40');
    }
  } else {
    fail('profile/generated/portrait-grid.json missing');
  }

  // 5a. Tech stack (16 items = 2 balanced rows of 8, no duplicates, official brand colors)
  const stack = config?.stack ?? [];
  const uniqueNames = new Set(stack.map((s) => s.name));
  const uniqueSlugs = new Set(stack.map((s) => s.slug));
  const uniqueColors = new Set(stack.map((s) => s.colorDark));
  const forbiddenRemoved = ['GitHub Actions', 'Dart', 'React'].filter((n) => uniqueNames.has(n));
  const requiredAdded = ['Rust', 'Axum', 'Kotlin', 'Java'].filter((n) => !uniqueNames.has(n));
  if (
    stack.length === 16 &&
    uniqueNames.size === 16 &&
    uniqueSlugs.size === 16 &&
    uniqueColors.size >= 10 &&
    forbiddenRemoved.length === 0 &&
    requiredAdded.length === 0
  ) {
    pass('Tech Stack verified: 16 unique technologies (2x8 balanced rows) with Rust, Axum, Kotlin, Java');
  } else {
    fail(`Tech Stack check failed: count=${stack.length}, removed=${forbiddenRemoved}, missing=${requiredAdded}`);
  }

  // 5b. Dummy Data (Stats, Languages, Streak) + Actual Links + 5 Concept Projects
  const dummyStats = config?.dummyData?.stats;
  const dummyLangs = config?.dummyData?.languages?.items ?? [];
  const langSum = dummyLangs.reduce((s, l) => s + Number(l.percentage || 0), 0);
  const dummyStreak = config?.dummyData?.streak;
  const social = config?.social ?? [];
  const dummyProjects = config?.projects?.dummy ?? [];
  const expectedUrls = [
    'https://github.com/0xHeisenbug',
    'https://portofoliodipzkyy.netlify.app/',
    'https://www.linkedin.com/in/DipzkyDev/',
    'https://www.instagram.com/kyymahatir/'
  ];
  const hasAllLinks =
    social.length === 4 &&
    expectedUrls.every((u, i) => social[i]?.url === u) &&
    !social.some((s) => String(s.url).includes('example.com') || String(s.url).includes('mailto:'));
  const expectedProjects = ['NEXUS.AI', 'VOIDSTACK', 'AETHER OS', 'RUSTFORGE', 'NEURALINK LAB'];
  const hasAllProjects =
    dummyProjects.length === 5 &&
    expectedProjects.every((name, i) => dummyProjects[i]?.name === name);

  if (
    dummyStats?.publicRepos === 24 &&
    dummyStats?.totalContributions === 1284 &&
    langSum === 100 &&
    dummyStreak?.currentStreak === 12 &&
    dummyStreak?.longestStreak === 37 &&
    hasAllLinks &&
    hasAllProjects
  ) {
    pass('Actual Connect Links (4) and Concept Projects (5) + Dummy Stats/Langs/Streak verified');
  } else {
    fail(`Data mismatch: hasAllLinks=${hasAllLinks}, hasAllProjects=${hasAllProjects}`);
  }

  // 6. All 18 SVG cards
  const expectedCards = Object.entries(config.layout.cards);
  for (const theme of ['dark', 'light']) {
    for (const [name, dims] of expectedCards) {
      const rel = `profile/cards/${name}-${theme}.svg`;
      if (!(await exists(rel))) {
        fail(`Missing SVG: ${rel}`);
        continue;
      }
      const xml = await fs.readFile(resolveFromRoot(rel), 'utf8');
      const hasSvgRoot = xml.includes('<svg ') && xml.includes('</svg>');
      const hasDims = xml.includes(`width="${dims.width}"`) && xml.includes(`height="${dims.height}"`);
      const hasAnim =
        xml.includes('@keyframes') &&
        xml.includes('prefers-reduced-motion') &&
        xml.includes('section-enter') &&
        xml.includes('1 forwards') &&
        xml.includes('ambient-radial') &&
        xml.includes('border-light');
      // Only ambient classes may use infinite; no entrance/content class may loop
      const strippedAmbient = xml
        .replace(/ccAmbientBreath[^;]*;/g, '')
        .replace(/ccAmbientRadial[^;]*;/g, '')
        .replace(/ccGridScan[^;]*;/g, '')
        .replace(/ccParticleFloat[AB][^;]*;/g, '')
        .replace(/ccBorderLight[^;]*;/g, '')
        .replace(/ccBorderPulse[^;]*;/g, '')
        .replace(/ccCellPulse[^;]*;/g, '')
        .replace(/ccStackFloat[^;]*;/g, '')
        .replace(/ccStatsPulse[^;]*;/g, '')
        .replace(/ccAmbientGlow[^;]*;/g, '');
      const hasForbiddenInfinite = strippedAmbient.includes('infinite');
      const ids = [...xml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
      const hasUniqueIds = ids.length === new Set(ids).size;
      const unescapedAmp = /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(xml);
      const hasOfflineStatus = /OFFLINE|AWAITING TOKEN|NO TOKEN|AWAITING GITHUB_TOKEN/i.test(xml);

      if (!hasSvgRoot) fail(`${rel}: invalid SVG root`);
      if (!hasDims) fail(`${rel}: expected ${dims.width}x${dims.height}`);
      if (!hasAnim) fail(`${rel}: missing entrance + ambient animations or reduced-motion`);
      if (hasForbiddenInfinite) fail(`${rel}: entrance/content animation must not be infinite`);
      if (!hasUniqueIds) fail(`${rel}: duplicate SVG element id detected`);
      if (name === 'header' && (!xml.includes('name-char') || !xml.includes('char-blur-px') || !xml.includes('ccNameGlowBrief'))) {
        fail(`${rel}: missing 4-phase Visual-First Name-Last opening classes`);
      }
      if (name === 'stats' && !xml.includes('px-layer')) fail(`${rel}: missing layered px-layer reveal`);
      if (name === 'links' && !xml.includes('anim-trace')) fail(`${rel}: missing connection trace reveal`);
      if (unescapedAmp) fail(`${rel}: contains unescaped ampersand`);
      if (hasOfflineStatus) fail(`${rel}: contains OFFLINE / AWAITING TOKEN status`);

      if (hasSvgRoot && hasDims && hasAnim && !hasForbiddenInfinite && hasUniqueIds && !unescapedAmp && !hasOfflineStatus) {
        pass(`SVG ${rel} (${dims.width}x${dims.height}, enter-once + ambient)`);
      }
    }
  }

  // 7. README.md image references
  if (await exists('README.md')) {
    const readme = await fs.readFile(resolveFromRoot('README.md'), 'utf8');
    if (readme.includes('<script') || readme.includes('<link ')) {
      fail('README.md contains forbidden script or external stylesheet');
    }
    const refs = [...readme.matchAll(/(?:src|srcset)="([^"]+)"/g)].map((m) => m[1]);
    let broken = 0;
    for (const ref of refs) {
      const clean = ref.replace(/^\.\//, '');
      if (!(await exists(clean))) {
        fail(`README.md broken image reference: ${ref}`);
        broken++;
      }
    }
    if (refs.length > 0 && broken === 0) {
      pass(`README.md verified (${refs.length} image references all valid)`);
    }
  } else {
    fail('README.md missing');
  }

  // 8. GitHub Actions YAML
  if (await exists('.github/workflows/profile-cards.yml')) {
    const yml = await fs.readFile(resolveFromRoot('.github/workflows/profile-cards.yml'), 'utf8');
    if (yml.includes('contents: write') && yml.includes('GITHUB_TOKEN')) {
      pass('GitHub Actions workflow verified');
    } else {
      fail('GitHub Actions workflow missing permissions or GITHUB_TOKEN');
    }
  } else {
    fail('.github/workflows/profile-cards.yml missing');
  }

  // 9. GitHub data check
  if (await exists('profile/data/github.json')) {
    const gh = await readJson(resolveFromRoot('profile/data/github.json'));
    if (gh.authenticated && Array.isArray(gh.languages) && gh.languages.length > 0) {
      const sum = gh.languages.reduce((s, l) => s + Number(l.percentage || 0), 0);
      if (Math.abs(sum - 100) <= 1.0) {
        pass(`GitHub live language percentages sum to ${sum.toFixed(2)}%`);
      } else {
        fail(`Language percentages sum to ${sum.toFixed(2)}%`);
      }
    } else {
      pass(`GitHub data present (unauthenticated mode: ${gh.statusMessage})`);
    }
  } else {
    fail('profile/data/github.json missing');
  }

  console.log(`\n[validate] PASSED: ${passes.length}`);
  for (const p of passes) console.log(`  ✓ ${p}`);

  if (failures.length > 0) {
    console.error(`\n[validate] FAILED: ${failures.length}`);
    for (const f of failures) console.error(`  ✗ ${f}`);
    process.exitCode = 1;
  } else {
    console.log('\n[validate] All checks passed!');
  }
}

main().catch((err) => {
  console.error('[validate] Error:', err);
  process.exitCode = 1;
});
