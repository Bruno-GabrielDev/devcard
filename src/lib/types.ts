/** Recorte dos campos da API do GitHub que a interface realmente usa. */
export interface GitHubUser {
  login: string
  id: number
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  company: string | null
  blog: string | null
  location: string | null
  followers: number
  following: number
  public_repos: number
  created_at: string
}

export interface GitHubRepository {
  id: number
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  fork: boolean
  archived: boolean
  updated_at: string
}

export interface Profile {
  user: GitHubUser
  repositories: GitHubRepository[]
}

/** Fatia de linguagem calculada a partir dos repositorios. */
export interface LanguageSlice {
  language: string
  count: number
  percentage: number
  color: string
}

/**
 * Uniao discriminada para o ciclo de vida da busca.
 *
 * Modelar assim impede combinacoes impossiveis: nao existe estado
 * carregando com dados, nem erro com dados. O compilador so libera
 * o acesso a `data` depois de checar `status === 'success'`.
 */
export type RequestState<TData, TError = Error> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: TData }
  | { status: 'error'; error: TError }

export type RepositorySort = 'stars' | 'updated' | 'name'
