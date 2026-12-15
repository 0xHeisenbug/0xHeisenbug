import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureDir, readJson, resolveFromRoot } from './lib/helpers.mjs';
import { processPortraitPhoto } from './lib/photo-processor.mjs';
import { createUnauthenticatedPayload } from './lib/github-api.mjs';
import {
  renderAboutCard,
  renderFooterCard,
  renderHeaderCard,
  renderLanguagesCard,
  renderLinksCard,
  renderProjectsCard,
  renderStackCard,
  renderStatsCard,
  renderStreakCard
} from './lib/cards.mjs';

function pictureBlock(name, alt, widthAttr = '100%') {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg" />
  <img alt="${alt}" src="./profile/cards/${name}-dark.svg" width="${widthAttr}" />
</picture>`;
}

function generateReadme(config) {
  const { displayName, tagline, bio, username } = config.identity;

  return `<div align="center">

${pictureBlock('header', `${displayName} — ${tagline} (${bio})`)}

<br />

${pictureBlock('about', `${displayName} — About and engineering timeline`)}

<br />

${pictureBlock('stack', `${displayName} — Technology stack`)}

<br />

<table>
  <tr>
    <td width="50%" align="center">
      ${pictureBlock('stats', `${username} — GitHub Statistics`)}
    </td>
    <td width="50%" align="center">
      ${pictureBlock('languages', `${username} — Language Distribution`)}
    </td>
  </tr>
</table>

<br />

${pictureBlock('streak', `${username} — Contribution Streak and Calendar`)}

<br />

${pictureBlock('projects', `${username} — Featured Repositories`)}

<br />

${pictureBlock('links', `${username} — Social and Contact Links`)}

<br />

${pictureBlock('footer', `${displayName} — Terminal Footer`)}

</div>
`;
}

async function main() {
  const config = await readJson(resolveFromRoot('profile', 'config.json'));
  const portrait = await processPortraitPhoto(config);

  let github;
  try {
    github = await readJson(resolveFromRoot('profile', 'data', 'github.json'));
  } catch {
    github = createUnauthenticatedPayload(
      config.identity.username,
      'profile/data/github.json not found; run npm run fetch'
    );
  }

  const cardsDir = resolveFromRoot('profile', 'cards');
  await ensureDir(cardsDir);

  const cardGenerators = [
    ['header', renderHeaderCard],
    ['about', renderAboutCard],
    ['stack', renderStackCard],
    ['stats', renderStatsCard],
    ['languages', renderLanguagesCard],
    ['streak', renderStreakCard],
    ['projects', renderProjectsCard],
    ['links', renderLinksCard],
    ['footer', renderFooterCard]
  ];

  const generatedFiles = [];

  for (const themeKey of ['dark', 'light']) {
    const theme = config.themes[themeKey];
    for (const [cardName, generator] of cardGenerators) {
      const svg = generator({ config, theme, portrait, github });
      const fileName = `${cardName}-${themeKey}.svg`;
      await fs.writeFile(path.join(cardsDir, fileName), svg, 'utf8');
      generatedFiles.push(`profile/cards/${fileName}`);
    }
  }

  const readmeContent = generateReadme(config);
  await fs.writeFile(resolveFromRoot('README.md'), readmeContent, 'utf8');

  console.log(`[render] Processed portrait: ${portrait.source} (${portrait.sourceDimensions.width}x${portrait.sourceDimensions.height}) -> ${portrait.gridSize}x${portrait.gridSize}`);
  console.log(`[render] Generated ${generatedFiles.length} SVG cards in profile/cards/`);
  console.log(`[render] Generated README.md`);
}

main().catch((err) => {
  console.error('[render] Failed:', err);
  process.exitCode = 1;
});
