const GITHUB_GRAPHQL_URL = 'https://api.github.com/graphql';

const PROFILE_QUERY = `
query($login: String!) {
  user(login: $login) {
    login
    name
    bio
    url
    followers {
      totalCount
    }
    following {
      totalCount
    }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: {field: UPDATED_AT, direction: DESC}) {
      totalCount
      nodes {
        name
        description
        url
        stargazerCount
        forkCount
        updatedAt
        primaryLanguage {
          name
          color
        }
        repositoryTopics(first: 5) {
          nodes {
            topic {
              name
            }
          }
        }
        languages(first: 10, orderBy: {field: SIZE, direction: DESC}) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    pinnedItems(first: 4, types: REPOSITORY) {
      nodes {
        ... on Repository {
          name
          description
          url
          stargazerCount
          forkCount
          updatedAt
          primaryLanguage {
            name
            color
          }
          repositoryTopics(first: 5) {
            nodes {
              topic {
                name
              }
            }
          }
        }
      }
    }
    pullRequests {
      totalCount
    }
    issues {
      totalCount
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
          }
        }
      }
    }
  }
}
`;

export function createUnauthenticatedPayload(username, reason = 'No GITHUB_TOKEN or GH_TOKEN provided') {
  return {
    username,
    fetchedAt: new Date().toISOString(),
    authenticated: false,
    isSampleData: true,
    statusMessage: reason,
    stats: null,
    languages: [],
    calendar: {
      totalContributions: null,
      currentStreak: null,
      longestStreak: null,
      longestStreakRange: null,
      currentStreakRange: null,
      weeks: []
    },
    featuredRepositories: []
  };
}

function computeStreaks(weeks) {
  const days = [];
  for (const w of weeks) {
    for (const d of w.contributionDays ?? []) {
      days.push({
        date: d.date,
        count: Number(d.contributionCount ?? 0),
        level: d.contributionLevel ?? 'NONE'
      });
    }
  }

  if (days.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      currentStreakRange: null,
      longestStreakRange: null
    };
  }

  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const day of days) {
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  // Current streak: count backwards from latest day (allowing today to be 0 if yesterday was active)
  let current = 0;
  let currentStart = null;
  let currentEnd = null;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && days[idx].count > 0) {
    if (current === 0) currentEnd = days[idx].date;
    currentStart = days[idx].date;
    current += 1;
    idx -= 1;
  }

  return {
    currentStreak: current,
    longestStreak: longest,
    currentStreakRange: current > 0 ? { start: currentStart, end: currentEnd } : null,
    longestStreakRange: longest > 0 ? { start: longestStart, end: longestEnd } : null
  };
}

function aggregateLanguages(repoNodes) {
  const totals = new Map();
  let grandTotal = 0;

  for (const repo of repoNodes) {
    const edges = repo?.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge?.node?.name;
      const size = Number(edge?.size ?? 0);
      if (!name || size <= 0) continue;
      totals.set(name, (totals.get(name) ?? 0) + size);
      grandTotal += size;
    }
  }

  if (grandTotal === 0) return [];

  return Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, bytes]) => ({
      name,
      bytes,
      percentage: Number(((bytes / grandTotal) * 100).toFixed(2))
    }));
}

function normalizeRepo(repo) {
  if (!repo || !repo.name || !repo.url) return null;
  const topics = (repo.repositoryTopics?.nodes ?? [])
    .map((n) => n?.topic?.name)
    .filter(Boolean);

  return {
    name: repo.name,
    description: repo.description || '',
    url: repo.url,
    stars: Number(repo.stargazerCount ?? 0),
    forks: Number(repo.forkCount ?? 0),
    primaryLanguage: repo.primaryLanguage?.name ?? null,
    tags: topics.slice(0, 3),
    updatedAt: repo.updatedAt ?? null
  };
}

export async function fetchGitHubProfileData(username, token) {
  if (!token || !String(token).trim()) {
    return createUnauthenticatedPayload(username, 'GITHUB_TOKEN / GH_TOKEN not set; local unauthenticated mode.');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(GITHUB_GRAPHQL_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': `Bearer ${token.trim()}`,
        'User-Agent': `${username}-profile-builder`
      },
      body: JSON.stringify({
        query: PROFILE_QUERY,
        variables: { login: username }
      }),
      signal: controller.signal
    });

    if (res.status === 401 || res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining');
      const reason =
        res.status === 429 || remaining === '0'
          ? 'GitHub API rate limit exceeded.'
          : `GitHub API authentication failed (HTTP ${res.status}).`;
      return createUnauthenticatedPayload(username, reason);
    }

    if (!res.ok) {
      return createUnauthenticatedPayload(username, `GitHub API HTTP error ${res.status}.`);
    }

    const json = await res.json();
    if (!json || typeof json !== 'object') {
      return createUnauthenticatedPayload(username, 'Invalid JSON response from GitHub API.');
    }

    if (Array.isArray(json.errors) && json.errors.length > 0 && !json.data?.user) {
      return createUnauthenticatedPayload(username, `GitHub GraphQL error: ${json.errors[0].message}`);
    }

    const user = json.data?.user;
    if (!user) {
      return createUnauthenticatedPayload(username, `GitHub user "${username}" not found or inaccessible.`);
    }

    const repoNodes = user.repositories?.nodes ?? [];
    const totalStars = repoNodes.reduce((sum, r) => sum + Number(r?.stargazerCount ?? 0), 0);
    const weeks = user.contributionsCollection?.contributionCalendar?.weeks ?? [];
    const totalContributions = Number(
      user.contributionsCollection?.contributionCalendar?.totalContributions ?? 0
    );
    const streaks = computeStreaks(weeks);
    const languages = aggregateLanguages(repoNodes);

    // Featured repositories: pinned first, then top non-fork public repos by stars
    const pinned = (user.pinnedItems?.nodes ?? []).map(normalizeRepo).filter(Boolean);
    const seen = new Set(pinned.map((r) => r.name));
    const fallbackRepos = repoNodes
      .slice()
      .sort((a, b) => Number(b.stargazerCount ?? 0) - Number(a.stargazerCount ?? 0))
      .map(normalizeRepo)
      .filter((r) => r && !seen.has(r.name));

    const featuredRepositories = [...pinned, ...fallbackRepos].slice(0, 4);

    return {
      username: user.login,
      fetchedAt: new Date().toISOString(),
      authenticated: true,
      isSampleData: false,
      statusMessage: 'Live GitHub GraphQL data',
      stats: {
        publicRepos: Number(user.repositories?.totalCount ?? repoNodes.length),
        totalContributions,
        starsReceived: totalStars,
        pullRequests: Number(user.pullRequests?.totalCount ?? 0),
        issues: Number(user.issues?.totalCount ?? 0),
        followers: Number(user.followers?.totalCount ?? 0)
      },
      languages,
      calendar: {
        totalContributions,
        ...streaks,
        weeks
      },
      featuredRepositories
    };
  } catch (err) {
    const message = err?.name === 'AbortError' ? 'GitHub API request timed out.' : (err?.message || 'Network error');
    return createUnauthenticatedPayload(username, message);
  } finally {
    clearTimeout(timeout);
  }
}
