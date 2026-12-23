/** Writes src/data/github.json: pull requests to other people's projects, and my own repositories. */
import { writeFile } from 'node:fs/promises';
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
  query ($merged: String!, $open: String!, $user: String!) {
    merged: search(query: $merged, type: ISSUE, first: 100) { nodes { ...pr } }
    open: search(query: $open, type: ISSUE, first: 100) { nodes { ...pr } }
    user(login: $user) {
      repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes { name description url homepageUrl primaryLanguage { name } }
      }
    }
  }
  fragment pr on PullRequest {
    title url createdAt mergedAt additions deletions
    repository { nameWithOwner }
  }`;

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { authorization: `Bearer ${token}`, 'user-agent': 'portfolio-sync' },
  body: JSON.stringify({
    query,
    variables: { merged: `${filters} is:merged`, open: `${filters} is:open`, user: github.user },
  }),
});
const { data, errors } = await response.json();
if (!response.ok || errors) throw new Error(`GitHub answered ${response.status}: ${JSON.stringify(errors)}`);

const pulls = (['merged', 'open'] as const)
  .flatMap((state) =>
    data[state].nodes.map((pr: any) => ({
      state,
      title: pr.title,
      url: pr.url,
      repo: pr.repository.nameWithOwner,
      date: pr.mergedAt ?? pr.createdAt,
      additions: pr.additions,
      deletions: pr.deletions,
    })),
  )
  .sort((a, b) => b.date.localeCompare(a.date));
if (!pulls.length) throw new Error('GitHub returned no pull requests. Keeping the last snapshot.');

const repos = data.user.repositories.nodes.map((repo: any) => ({
  name: repo.name,
  description: repo.description ?? '',
  url: repo.url,
  homepage: repo.homepageUrl || null,
  language: repo.primaryLanguage?.name ?? null,
}));

await writeFile(new URL('../src/data/github.json', import.meta.url), JSON.stringify({ pulls, repos }, null, 2) + '\n');
console.log(`${pulls.length} pull requests, ${repos.length} repositories`);
