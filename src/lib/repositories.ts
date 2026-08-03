import type { GitHubRepository, RepositorySort } from './types.ts'

export interface RepositoryFilters {
  language: string | null
  hideForks: boolean
  sort: RepositorySort
}

/** Aplica filtro e ordenacao sem alterar o array original. */
export function filterRepositories(
  repositories: GitHubRepository[],
  filters: RepositoryFilters,
): GitHubRepository[] {
  const filtered = repositories.filter((repository) => {
    if (filters.hideForks && repository.fork) return false
    if (filters.language && repository.language !== filters.language) return false
    return true
  })

  return [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case 'stars':
        return b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name)
      case 'name':
        return a.name.localeCompare(b.name)
      case 'updated':
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    }
  })
}

/** 1200 vira "1,2k"; abaixo de mil mantem o numero cheio. */
export function formatCount(value: number): string {
  if (value < 1000) return String(value)
  const thousands = value / 1000
  if (thousands < 100) return `${thousands.toFixed(1).replace('.', ',').replace(',0', '')}k`
  return `${Math.round(thousands)}k`
}

const RELATIVE = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

const UNITS: ReadonlyArray<{ unit: Intl.RelativeTimeFormatUnit; ms: number }> = [
  { unit: 'year', ms: 365 * 24 * 60 * 60 * 1000 },
  { unit: 'month', ms: 30 * 24 * 60 * 60 * 1000 },
  { unit: 'day', ms: 24 * 60 * 60 * 1000 },
  { unit: 'hour', ms: 60 * 60 * 1000 },
  { unit: 'minute', ms: 60 * 1000 },
]

/** "atualizado ha 3 dias" a partir de uma data ISO. */
export function formatRelativeDate(isoDate: string, now: Date = new Date()): string {
  const elapsed = new Date(isoDate).getTime() - now.getTime()

  for (const { unit, ms } of UNITS) {
    if (Math.abs(elapsed) >= ms) {
      return RELATIVE.format(Math.round(elapsed / ms), unit)
    }
  }

  return 'agora mesmo'
}

/** "No GitHub desde março de 2021". */
export function formatJoinDate(isoDate: string): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    new Date(isoDate),
  )
}

/** Garante protocolo em links de blog, que o GitHub devolve sem http as vezes. */
export function normalizeUrl(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}
