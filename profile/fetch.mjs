import { readJson, resolveFromRoot, writeJson } from './lib/helpers.mjs';
import { fetchGitHubProfileData } from './lib/github-api.mjs';

async function main() {
  const config = await readJson(resolveFromRoot('profile', 'config.json'));
  const username = config?.identity?.username ?? '0xHeisenbug';
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

  const data = await fetchGitHubProfileData(username, token);
  const outPath = resolveFromRoot('profile', 'data', 'github.json');
  await writeJson(outPath, data);

  if (data.authenticated) {
    console.log(`[fetch] Live GitHub data saved for @${data.username} -> profile/data/github.json`);
  } else {
    console.log(`[fetch] Unauthenticated mode (${data.statusMessage}) -> profile/data/github.json`);
  }
}

main().catch((err) => {
  console.error('[fetch] Failed:', err);
  process.exitCode = 1;
});
