import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App.tsx'
import { jsonResponse, makeRepository, makeUser } from './fixtures.ts'

afterEach(() => {
  vi.unstubAllGlobals()
})

const REPOSITORIES = [
  makeRepository({ id: 1, name: 'anotacoes', language: 'TypeScript', stargazers_count: 30 }),
  makeRepository({ id: 2, name: 'estudos-java', language: 'Java', stargazers_count: 120 }),
  makeRepository({ id: 3, name: 'fork-alheio', language: 'Java', stargazers_count: 4, fork: true }),
]

function stubSuccess(): void {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) =>
      String(input).includes('/repos')
        ? jsonResponse(REPOSITORIES)
        : jsonResponse(makeUser({ login: 'octocat', name: 'The Octocat' })),
    ),
  )
}

async function searchFor(login: string): Promise<void> {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Nome de usuario no GitHub'), login)
  await user.click(screen.getByRole('button', { name: 'Buscar perfil' }))
}

describe('DevCard', () => {
  it('abre com uma orientacao e sem chamar a API', () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    render(<App />)

    expect(screen.getByText('Comece por um nome de usuario')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('mostra o perfil e os repositorios depois da busca', async () => {
    stubSuccess()
    render(<App />)

    await searchFor('octocat')

    expect(await screen.findByText('The Octocat')).toBeInTheDocument()
    expect(screen.getByText('@octocat')).toBeInTheDocument()
    expect(screen.getByText('anotacoes')).toBeInTheDocument()
    expect(screen.getByText('estudos-java')).toBeInTheDocument()
  })

  it('calcula a faixa de linguagens do perfil', async () => {
    stubSuccess()
    render(<App />)

    await searchFor('octocat')

    const faixa = await screen.findByRole('img', { name: /linguagens mais usadas/i })

    expect(faixa).toHaveAccessibleName(/Java 66\.7%/)
    expect(faixa).toHaveAccessibleName(/TypeScript 33\.3%/)
  })

  it('ordena os repositorios por estrelas por padrao', async () => {
    stubSuccess()
    render(<App />)

    await searchFor('octocat')
    await screen.findByText('estudos-java')

    const nomes = screen.getAllByRole('heading', { level: 3 }).map((item) => item.textContent)

    expect(nomes).toEqual(['estudos-java', 'anotacoes', 'fork-alheio'])
  })

  it('filtra os repositorios por linguagem', async () => {
    const user = userEvent.setup()
    stubSuccess()
    render(<App />)

    await searchFor('octocat')
    await screen.findByText('anotacoes')

    await user.selectOptions(screen.getByLabelText(/linguagem/i), 'TypeScript')

    expect(screen.getByText('anotacoes')).toBeInTheDocument()
    expect(screen.queryByText('estudos-java')).not.toBeInTheDocument()
  })

  it('esconde os forks quando a opcao e marcada', async () => {
    const user = userEvent.setup()
    stubSuccess()
    render(<App />)

    await searchFor('octocat')
    await screen.findByText('fork-alheio')

    await user.click(screen.getByLabelText(/esconder forks/i))

    expect(screen.queryByText('fork-alheio')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /repositorios \(2\)/i })).toBeInTheDocument()
  })

  it('explica o que fazer quando o perfil nao existe', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({ message: 'Not Found' }, { status: 404 })),
    )
    render(<App />)

    await searchFor('nao-existe-mesmo')

    expect(await screen.findByRole('alert')).toHaveTextContent('Perfil nao encontrado')
  })

  it('avisa quando o limite da API foi atingido', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => jsonResponse({}, { status: 403, headers: { 'x-ratelimit-remaining': '0' } })),
    )
    render(<App />)

    await searchFor('octocat')

    expect(await screen.findByText('Limite de requisicoes atingido')).toBeInTheDocument()
  })

  it('guarda a busca na URL para o link poder ser compartilhado', async () => {
    stubSuccess()
    render(<App />)

    await searchFor('octocat')
    await screen.findByText('The Octocat')

    expect(window.location.search).toBe('?user=octocat')
  })

  it('carrega o perfil direto quando a URL ja traz o parametro', async () => {
    window.history.pushState({}, '', '/?user=octocat')
    stubSuccess()

    render(<App />)

    expect(await screen.findByText('The Octocat')).toBeInTheDocument()
  })

  it('busca ao clicar em uma sugestao', async () => {
    const user = userEvent.setup()
    stubSuccess()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '@torvalds' }))

    await waitFor(() => expect(window.location.search).toBe('?user=torvalds'))
    expect(await screen.findByText('The Octocat')).toBeInTheDocument()
  })

  it('avisa quando nenhum repositorio sobra depois do filtro', async () => {
    const user = userEvent.setup()
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes('/repos')
          ? jsonResponse([makeRepository({ id: 9, name: 'so-um', fork: true, language: 'Go' })])
          : jsonResponse(makeUser()),
      ),
    )
    render(<App />)

    await searchFor('octocat')
    await screen.findByText('so-um')

    await user.click(screen.getByLabelText(/esconder forks/i))

    const aviso = screen.getByText('Nenhum repositorio com esses filtros')
    expect(within(aviso.parentElement as HTMLElement).getByText(/troque a linguagem/i)).toBeInTheDocument()
  })
})
