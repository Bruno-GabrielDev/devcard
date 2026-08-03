import { afterEach, describe, expect, it, vi } from 'vitest'
import { GitHubError, describeError, fetchProfile, isValidLogin } from '../lib/github.ts'
import { jsonResponse, makeRepository, makeUser } from './fixtures.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

function stubFetch(implementation: (url: string) => Promise<Response>): void {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => implementation(String(input))),
  )
}

describe('isValidLogin', () => {
  it.each(['torvalds', 'Bruno-GabrielDev', 'a', 'a1-b2'])('aceita "%s"', (login) => {
    expect(isValidLogin(login)).toBe(true)
  })

  it.each(['', '-comeca-com-hifen', 'termina-', 'dois--hifens', 'espaco no meio', 'a'.repeat(40)])(
    'rejeita "%s"',
    (login) => {
      expect(isValidLogin(login)).toBe(false)
    },
  )
})

describe('fetchProfile', () => {
  it('devolve perfil e repositorios em uma unica chamada', async () => {
    stubFetch(async (url) =>
      url.includes('/repos')
        ? jsonResponse([makeRepository({ name: 'linux' })])
        : jsonResponse(makeUser({ login: 'torvalds' })),
    )

    const profile = await fetchProfile('torvalds')

    expect(profile.user.login).toBe('torvalds')
    expect(profile.repositories[0]?.name).toBe('linux')
  })

  it('classifica 404 como perfil inexistente', async () => {
    stubFetch(async () => jsonResponse({ message: 'Not Found' }, { status: 404 }))

    await expect(fetchProfile('usuario-que-nao-existe')).rejects.toMatchObject({
      kind: 'not-found',
    })
  })

  it('classifica 403 sem cota restante como limite de requisicoes', async () => {
    stubFetch(async () =>
      jsonResponse({}, { status: 403, headers: { 'x-ratelimit-remaining': '0' } }),
    )

    await expect(fetchProfile('octocat')).rejects.toMatchObject({ kind: 'rate-limit' })
  })

  it('classifica falha de rede', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch')
    })

    await expect(fetchProfile('octocat')).rejects.toMatchObject({ kind: 'network' })
  })

  it('rejeita login invalido antes de chamar a API', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchProfile('nome invalido!')).rejects.toMatchObject({ kind: 'invalid-login' })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('trata status inesperado como erro desconhecido', async () => {
    stubFetch(async () => jsonResponse({}, { status: 500 }))

    await expect(fetchProfile('octocat')).rejects.toMatchObject({ kind: 'unknown' })
  })
})

describe('describeError', () => {
  it('escreve uma mensagem propria para cada categoria', () => {
    const kinds = ['not-found', 'rate-limit', 'network', 'invalid-login', 'unknown'] as const
    const titles = kinds.map((kind) => describeError(new GitHubError(kind, '')).title)

    expect(new Set(titles).size).toBe(kinds.length)
  })
})
