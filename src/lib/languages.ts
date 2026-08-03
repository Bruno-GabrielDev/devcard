import type { GitHubRepository, LanguageSlice } from './types.ts'

/** Cores usadas pelo proprio GitHub para marcar linguagens. */
const LANGUAGE_COLORS: Readonly<Record<string, string>> = {
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  Python: '#3572A5',
  Java: '#b07219',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  'C#': '#178600',
  'C++': '#f34b7d',
  C: '#555555',
  Go: '#00ADD8',
  Rust: '#dea584',
  Ruby: '#701516',
  PHP: '#4F5D95',
  Swift: '#F05138',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Vue: '#41b883',
  Elixir: '#6e4a7e',
  Lua: '#000080',
  R: '#198CE7',
  Scala: '#c22d40',
  Haskell: '#5e5086',
}

const FALLBACK_COLOR = '#8b98a5'

export function languageColor(language: string): string {
  return LANGUAGE_COLORS[language] ?? FALLBACK_COLOR
}

/**
 * Conta quantos repositorios usam cada linguagem e converte em percentual.
 *
 * Repositorios sem linguagem detectada ficam de fora: entrariam como uma
 * fatia "indefinida" que nao diz nada sobre o perfil.
 */
export function summarizeLanguages(repositories: GitHubRepository[]): LanguageSlice[] {
  const counts = new Map<string, number>()

  for (const repository of repositories) {
    if (!repository.language) continue
    counts.set(repository.language, (counts.get(repository.language) ?? 0) + 1)
  }

  const total = [...counts.values()].reduce((sum, count) => sum + count, 0)
  if (total === 0) return []

  return [...counts.entries()]
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / total) * 1000) / 10,
      color: languageColor(language),
    }))
    .sort((a, b) => b.count - a.count || a.language.localeCompare(b.language))
}

/** Linguagens distintas encontradas, em ordem alfabetica, para o filtro. */
export function availableLanguages(repositories: GitHubRepository[]): string[] {
  const languages = new Set<string>()

  for (const repository of repositories) {
    if (repository.language) languages.add(repository.language)
  }

  return [...languages].sort((a, b) => a.localeCompare(b))
}
