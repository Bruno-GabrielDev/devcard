import type { GitHubRepository, GitHubUser, Profile } from './types.ts'

const API_BASE = 'https://api.github.com'
const REPOS_PER_PAGE = 100

/** Categorias de falha que a interface trata de formas diferentes. */
export type GitHubErrorKind = 'not-found' | 'rate-limit' | 'network' | 'invalid-login' | 'unknown'

export class GitHubError extends Error {
  readonly kind: GitHubErrorKind

  constructor(kind: GitHubErrorKind, message: string) {
    super(message)
    this.name = 'GitHubError'
    this.kind = kind
  }
}

/** Mensagem pronta para exibir, por categoria de erro. */
export function describeError(error: GitHubError): { title: string; detail: string } {
  switch (error.kind) {
    case 'not-found':
      return {
        title: 'Perfil nao encontrado',
        detail: 'Confira a grafia do nome de usuario. Ele aparece na URL do perfil no GitHub.',
      }
    case 'rate-limit':
      return {
        title: 'Limite de requisicoes atingido',
        detail: 'A API publica do GitHub aceita 60 buscas por hora sem autenticacao. Tente de novo em alguns minutos.',
      }
    case 'network':
      return {
        title: 'Sem conexao com a API',
        detail: 'Verifique sua internet e tente novamente.',
      }
    case 'invalid-login':
      return {
        title: 'Nome de usuario invalido',
        detail: 'Use apenas letras, numeros e hifens, com ate 39 caracteres.',
      }
    default:
      return {
        title: 'Nao foi possivel completar a busca',
        detail: 'A API do GitHub respondeu de forma inesperada. Tente novamente.',
      }
  }
}

/** Regra oficial do GitHub para nomes de usuario. */
export function isValidLogin(login: string): boolean {
  return /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/.test(login.trim())
}

/**
 * Requisicao generica: o chamador declara o formato esperado e recebe
 * um valor ja tipado, sem `any` circulando pela aplicacao.
 */
async function request<TResponse>(path: string, signal?: AbortSignal): Promise<TResponse> {
  let response: Response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { Accept: 'application/vnd.github+json' },
      ...(signal ? { signal } : {}),
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new GitHubError('network', 'Falha ao conectar na API do GitHub.')
  }

  if (response.ok) {
    return (await response.json()) as TResponse
  }

  if (response.status === 404) {
    throw new GitHubError('not-found', 'Usuario nao encontrado.')
  }

  const remaining = response.headers.get('x-ratelimit-remaining')
  if ((response.status === 403 || response.status === 429) && remaining === '0') {
    throw new GitHubError('rate-limit', 'Limite de requisicoes da API atingido.')
  }

  throw new GitHubError('unknown', `A API respondeu com status ${response.status}.`)
}

export function fetchUser(login: string, signal?: AbortSignal): Promise<GitHubUser> {
  return request<GitHubUser>(`/users/${encodeURIComponent(login)}`, signal)
}

export function fetchRepositories(login: string, signal?: AbortSignal): Promise<GitHubRepository[]> {
  return request<GitHubRepository[]>(
    `/users/${encodeURIComponent(login)}/repos?per_page=${REPOS_PER_PAGE}&sort=updated`,
    signal,
  )
}

/** Busca perfil e repositorios em paralelo, porque um nao depende do outro. */
export async function fetchProfile(login: string, signal?: AbortSignal): Promise<Profile> {
  const trimmed = login.trim()

  if (!isValidLogin(trimmed)) {
    throw new GitHubError('invalid-login', 'Nome de usuario fora do formato aceito pelo GitHub.')
  }

  const [user, repositories] = await Promise.all([
    fetchUser(trimmed, signal),
    fetchRepositories(trimmed, signal),
  ])

  return { user, repositories }
}
