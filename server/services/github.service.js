import Profile from '../model/profile.model.js';
import logger from '../logging/logger.js';

const API = 'https://api.github.com';
const TTL_MS = 10 * 60 * 1000;
const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;
const cache = new Map(); // username -> { at, value }

async function gh(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'portfolio-platform' };
  // Optional server-side token (raises rate limits). It is never sent to the browser.
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`${API}${path}`, { headers, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
  return res.json();
}

/** Public GitHub data for the configured username. Never throws: returns { available:false } on failure. */
export async function getGithubActivity() {
  const profile = await Profile.findOne({ key: 'main' }).select('githubUsername').lean();
  const username = (profile?.githubUsername || process.env.GITHUB_USERNAME || 'SohagGaziKhan').trim();
  if (!username || !USERNAME_RE.test(username)) return { available: false, username: '', reason: 'not_configured' };

  const hit = cache.get(username);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;

  try {
    const [user, repos, events] = await Promise.all([
      gh(`/users/${username}`),
      gh(`/users/${username}/repos?sort=pushed&per_page=100&type=owner`),
      gh(`/users/${username}/events/public?per_page=30`).catch(() => []),
    ]);
    const value = {
      available: true,
      username,
      profile: { name: user.name, login: user.login, url: user.html_url, avatar: user.avatar_url, bio: user.bio, publicRepos: user.public_repos, followers: user.followers },
      repos: repos.filter((r) => !r.fork).slice(0, 6).map((r) => ({
        name: r.name, description: r.description, url: r.html_url, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at,
      })),
      recentPushes: events.filter((e) => e.type === 'PushEvent').slice(0, 6).map((e) => ({ repo: e.repo?.name, at: e.created_at, commits: e.payload?.size ?? 0 })),
      fetchedAt: new Date().toISOString(),
    };
    cache.set(username, { at: Date.now(), value });
    return value;
  } catch (err) {
    logger.warn({ err: err.message }, 'GitHub fetch failed');
    if (hit) return { ...hit.value, stale: true };
    return { available: false, username, reason: 'unavailable' };
  }
}
