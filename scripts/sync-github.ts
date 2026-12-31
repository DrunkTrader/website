/**
 * Writes src/data/github.json, with pull requests to other people's projects and my own repositories,
 * src/data/activity.json, with GitHub's contribution calendar, and public/avatars.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { execSync } from 'node:child_process';
import { github } from '../src/site.ts';

const token = process.env.GITHUB_TOKEN ?? execSync('gh auth token', { encoding: 'utf8' }).trim();

const filters = [
  'is:pr is:public sort:updated-desc',
  `author:${github.user}`,
  ...github.excludeOwners.map((owner) => `-user:${owner}`),
  ...github.excludeRepos.map((repo) => `-repo:${repo}`),
].join(' ');

const query = `
  query ($merged: String!, $open: String!, $closed: String!, $user: String!) {
    merged: search(query: $merged, type: ISSUE, first: 100) { nodes { ...pr } }
    open: search(query: $open, type: ISSUE, first: 100) { nodes { ...pr } }
    closed: search(query: $closed, type: ISSUE, first: 100) {
      nodes {
        ...pr
        ... on PullRequest {
          commits(first: 20) { nodes { commit { authoredDate } } }
          timelineItems(last: 20, itemTypes: CROSS_REFERENCED_EVENT) {
            nodes { ... on CrossReferencedEvent { source { ... on PullRequest {
              url mergedAt author { login } repository { nameWithOwner }
              commits(first: 20) { nodes { commit { authoredDate author { user { login } } } } }
            } } } }
          }
        }
      }
    }
    user(login: $user) {
      contributionsCollection {
        contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } }
      }
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes { name description url homepageUrl primaryLanguage { name } }
      }
    }
  }
  fragment pr on PullRequest {
    title url createdAt mergedAt additions deletions
    repository { nameWithOwner owner { login avatarUrl(size: 64) } }
  }`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'user-agent': 'portfolio-sync' },
  body: JSON.stringify({
    query,
    variables: { merged: `${filters} is:merged`, open: `${filters} is:open`, closed: `${filters} is:closed is:unmerged`, user: github.user },
  }),
});
const { data, errors } = await response.json();
if (!response.ok || errors) throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(errors)}`);

/**
 * Some maintainers close a pull request and merge its commits through one of their own.
 * A cherry-picked commit keeps its author and the time it was written, so that is what finds it.
 */
const landed = data.closed.nodes.flatMap((pr: any) => {
  const written = new Set(pr.commits.nodes.map(({ commit }: any) => commit.authoredDate));
  const via = pr.timelineItems.nodes
    .map(({ source }: any) => source)
    .find(
      (other: any) =>
        other.mergedAt &&
        other.author?.login !== github.user &&
        other.repository.nameWithOwner === pr.repository.nameWithOwner &&
        other.commits.nodes.some(({ commit }: any) => commit.author.user?.login === github.user && written.has(commit.authoredDate)),
    );
  return via ? [{ ...pr, mergedAt: via.mergedAt, via: via.url }] : [];
});

const found = { merged: [...data.merged.nodes, ...landed], open: data.open.nodes };
const pulls = (['merged', 'open'] as const)
  .flatMap((state) =>
    found[state].map((pr: any) => ({
      state,
      title: pr.title,
      url: pr.url,
      repo: pr.repository.nameWithOwner,
      date: pr.mergedAt ?? pr.createdAt,
      additions: pr.additions,
      deletions: pr.deletions,
      via: pr.via ?? null,
    })),
  )
  .sort((a, b) => b.date.localeCompare(a.date));
if (!pulls.length) throw new Error('GitHub returned no pull requests. Keeping the last snapshot.');

const avatars = new URL('../public/avatars/', import.meta.url);
await mkdir(avatars, { recursive: true });
const owners = new Map<string, string>([...found.merged, ...found.open].map(({ repository: { owner } }: any) => [owner.login, owner.avatarUrl]));
await Promise.all(
  [...owners].map(async ([login, url]) => {
    const image = await fetch(url);
    if (!image.ok) throw new Error(`No avatar for ${login}: ${image.status}`);
    await writeFile(new URL(`${login}.png`, avatars), Buffer.from(await image.arrayBuffer()));
  }),
);

const repos = data.user.repositories.nodes.map((repo: any) => ({
  name: repo.name,
  description: repo.description ?? '',
  url: repo.url,
  homepage: repo.homepageUrl || null,
  language: repo.primaryLanguage?.name ?? null,
}));

const levels = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
const calendar = data.user.contributionsCollection.contributionCalendar;
const activity = {
  total: calendar.totalContributions,
  weeks: calendar.weeks.map(({ contributionDays }: any) =>
    contributionDays.map((day: any) => ({ date: day.date, count: day.contributionCount, level: levels.indexOf(day.contributionLevel) })),
  ),
};

await writeFile(new URL('../src/data/activity.json', import.meta.url), JSON.stringify(activity) + '\n');
await writeFile(new URL('../src/data/github.json', import.meta.url), JSON.stringify({ pulls, repos }, null, 2) + '\n');
console.log(`${pulls.length} pull requests, ${repos.length} repositories, ${activity.total} contributions`);
