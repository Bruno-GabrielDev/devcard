import { useCallback, useEffect, useRef, useState } from 'react'
import { GitHubError, fetchProfile } from '../lib/github.ts'
import type { Profile, RequestState } from '../lib/types.ts'

/**
 * Controla a busca de um perfil.
 *
 * Cada nova busca cancela a anterior com AbortController: sem isso, uma
 * resposta lenta poderia sobrescrever o resultado de uma busca mais recente.
 */
export function useGitHubProfile() {
  const [state, setState] = useState<RequestState<Profile, GitHubError>>({ status: 'idle' })
  const controllerRef = useRef<AbortController | null>(null)

  useEffect(() => () => controllerRef.current?.abort(), [])

  const search = useCallback(async (login: string): Promise<void> => {
    controllerRef.current?.abort()

    const controller = new AbortController()
    controllerRef.current = controller
    setState({ status: 'loading' })

    try {
      const data = await fetchProfile(login, controller.signal)
      if (!controller.signal.aborted) setState({ status: 'success', data })
    } catch (error) {
      if (controller.signal.aborted) return

      setState({
        status: 'error',
        error:
          error instanceof GitHubError
            ? error
            : new GitHubError('unknown', 'Erro inesperado durante a busca.'),
      })
    }
  }, [])

  const reset = useCallback((): void => {
    controllerRef.current?.abort()
    setState({ status: 'idle' })
  }, [])

  return { state, search, reset }
}
