import { describe, expect, it } from 'vitest'
import { availableLanguages, languageColor, summarizeLanguages } from '../lib/languages.ts'
import {
  filterRepositories,
  formatCount,
  formatJoinDate,
  formatRelativeDate,
  normalizeUrl,
} from '../lib/repositories.ts'
import { makeRepository } from './fixtures.ts'

describe('summarizeLanguages', () => {
  it('agrupa por linguagem e calcula o percentual', () => {
    const slices = summarizeLanguages([
      makeRepository({ language: 'TypeScript' }),
      makeRepository({ language: 'TypeScript' }),
      makeRepository({ language: 'Java' }),
      makeRepository({ language: 'Java' }),
    ])

    expect(slices).toHaveLength(2)
    expect(slices[0]?.percentage).toBe(50)
  })

  it('ordena da linguagem mais usada para a menos usada', () => {
    const slices = summarizeLanguages([
      makeRepository({ language: 'Java' }),
      makeRepository({ language: 'Dart' }),
      makeRepository({ language: 'Dart' }),
    ])

    expect(slices[0]?.language).toBe('Dart')
  })

  it('ignora repositorios sem linguagem detectada', () => {
    const slices = summarizeLanguages([
      makeRepository({ language: null }),
      makeRepository({ language: 'Python' }),
    ])

    expect(slices).toHaveLength(1)
    expect(slices[0]?.percentage).toBe(100)
  })

  it('devolve lista vazia quando nenhuma linguagem foi detectada', () => {
    expect(summarizeLanguages([makeRepository({ language: null })])).toEqual([])
  })
})

describe('languageColor', () => {
  it('usa a cor oficial de linguagens conhecidas', () => {
    expect(languageColor('TypeScript')).toBe('#3178c6')
  })

  it('tem cor de reserva para linguagens fora do mapa', () => {
    expect(languageColor('Brainfuck')).toBe('#8b98a5')
  })
})

describe('availableLanguages', () => {
  it('lista linguagens distintas em ordem alfabetica', () => {
    const languages = availableLanguages([
      makeRepository({ language: 'Python' }),
      makeRepository({ language: 'Dart' }),
      makeRepository({ language: 'Python' }),
      makeRepository({ language: null }),
    ])

    expect(languages).toEqual(['Dart', 'Python'])
  })
})

describe('filterRepositories', () => {
  const repositories = [
    makeRepository({ name: 'zebra', language: 'Java', stargazers_count: 5, fork: false }),
    makeRepository({ name: 'alpha', language: 'Dart', stargazers_count: 40, fork: true }),
    makeRepository({ name: 'meio', language: 'Java', stargazers_count: 12, fork: false }),
  ]

  it('ordena por estrelas', () => {
    const result = filterRepositories(repositories, {
      language: null,
      hideForks: false,
      sort: 'stars',
    })

    expect(result.map((item) => item.name)).toEqual(['alpha', 'meio', 'zebra'])
  })

  it('ordena por nome', () => {
    const result = filterRepositories(repositories, {
      language: null,
      hideForks: false,
      sort: 'name',
    })

    expect(result.map((item) => item.name)).toEqual(['alpha', 'meio', 'zebra'])
  })

  it('esconde forks quando pedido', () => {
    const result = filterRepositories(repositories, {
      language: null,
      hideForks: true,
      sort: 'stars',
    })

    expect(result.every((item) => !item.fork)).toBe(true)
    expect(result).toHaveLength(2)
  })

  it('filtra por linguagem', () => {
    const result = filterRepositories(repositories, {
      language: 'Java',
      hideForks: false,
      sort: 'stars',
    })

    expect(result).toHaveLength(2)
  })

  it('nao altera o array recebido', () => {
    const original = [...repositories]
    filterRepositories(repositories, { language: null, hideForks: false, sort: 'name' })

    expect(repositories).toEqual(original)
  })
})

describe('formatCount', () => {
  it.each([
    [0, '0'],
    [999, '999'],
    [1000, '1k'],
    [1200, '1,2k'],
    [15400, '15,4k'],
    [120000, '120k'],
  ])('formata %i como "%s"', (value, expected) => {
    expect(formatCount(value)).toBe(expected)
  })
})

describe('formatRelativeDate', () => {
  const now = new Date('2026-08-03T12:00:00Z')

  it('descreve dias no passado', () => {
    expect(formatRelativeDate('2026-07-31T12:00:00Z', now)).toContain('3 dias')
  })

  it('descreve meses no passado', () => {
    expect(formatRelativeDate('2026-05-03T12:00:00Z', now)).toContain('meses')
  })

  it('usa "agora mesmo" para diferencas minimas', () => {
    expect(formatRelativeDate('2026-08-03T11:59:30Z', now)).toBe('agora mesmo')
  })
})

describe('formatJoinDate', () => {
  it('escreve mes e ano por extenso', () => {
    expect(formatJoinDate('2021-03-15T00:00:00Z')).toContain('2021')
  })
})

describe('normalizeUrl', () => {
  it('adiciona protocolo quando falta', () => {
    expect(normalizeUrl('exemplo.com')).toBe('https://exemplo.com')
  })

  it('mantem urls que ja tem protocolo', () => {
    expect(normalizeUrl('http://exemplo.com')).toBe('http://exemplo.com')
  })
})
