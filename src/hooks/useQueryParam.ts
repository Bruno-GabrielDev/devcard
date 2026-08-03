import { useCallback, useEffect, useState } from 'react'

/**
 * Le e escreve um parametro da URL, mantendo o botao voltar funcionando.
 *
 * Assim uma busca vira um link compartilhavel: /?user=torvalds abre o
 * perfil ja carregado.
 */
export function useQueryParam(key: string): [string | null, (value: string | null) => void] {
  const [value, setValue] = useState<string | null>(() => readParam(key))

  useEffect(() => {
    const handlePopState = (): void => setValue(readParam(key))
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [key])

  const update = useCallback(
    (next: string | null): void => {
      const params = new URLSearchParams(window.location.search)

      if (next) params.set(key, next)
      else params.delete(key)

      const query = params.toString()
      window.history.pushState({}, '', query ? `?${query}` : window.location.pathname)
      setValue(next)
    },
    [key],
  )

  return [value, update]
}

function readParam(key: string): string | null {
  return new URLSearchParams(window.location.search).get(key)
}
