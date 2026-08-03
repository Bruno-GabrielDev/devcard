import type { GitHubRepository, GitHubUser } from '../lib/types.ts'

export function makeUser(overrides: Partial<GitHubUser> = {}): GitHubUser {
  return {
    login: 'octocat',
    id: 1,
    name: 'The Octocat',
    avatar_url: 'https://avatars.githubusercontent.com/u/1',
    html_url: 'https://github.com/octocat',
    bio: 'Mascote do GitHub.',
    company: '@github',
    blog: 'github.blog',
    location: 'San Francisco',
    followers: 1500,
    following: 9,
    public_repos: 8,
    created_at: '2011-01-25T18:44:36Z',
    ...overrides,
  }
}

export function makeRepository(overrides: Partial<GitHubRepository> = {}): GitHubRepository {
  return {
    id: Math.floor(Math.random() * 1_000_000),
    name: 'hello-world',
    html_url: 'https://github.com/octocat/hello-world',
    description: 'Repositorio de exemplo.',
    language: 'TypeScript',
    stargazers_count: 10,
    forks_count: 2,
    fork: false,
    archived: false,
    updated_at: '2026-07-20T10:00:00Z',
    ...overrides,
  }
}

/** Resposta HTTP falsa, para o mock do fetch. */
export function jsonResponse(
  body: unknown,
  init: { status?: number; headers?: Record<string, string> } = {},
): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
}
