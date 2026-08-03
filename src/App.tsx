import { useEffect, useMemo, useState } from 'react'

import { ProfileCard } from './components/ProfileCard.tsx'
import { RepositoryList } from './components/RepositoryList.tsx'
import { SearchBar } from './components/SearchBar.tsx'
import { Notice, ProfileSkeleton } from './components/StateMessage.tsx'
import { useGitHubProfile } from './hooks/useGitHubProfile.ts'
import { useQueryParam } from './hooks/useQueryParam.ts'
import { describeError } from './lib/github.ts'
import { availableLanguages } from './lib/languages.ts'
import { filterRepositories } from './lib/repositories.ts'
import type { RepositorySort } from './lib/types.ts'

export default function App() {
  const [loginParam, setLoginParam] = useQueryParam('user')
  const { state, search } = useGitHubProfile()

  const [sort, setSort] = useState<RepositorySort>('stars')
  const [language, setLanguage] = useState<string | null>(null)
  const [hideForks, setHideForks] = useState<boolean>(false)

  // Uma URL com ?user=... deve abrir o perfil ja carregado.
  useEffect(() => {
    if (loginParam) void search(loginParam)
  }, [loginParam, search])

  const handleSearch = (login: string): void => {
    setLanguage(null)
    if (login === loginParam) void search(login)
    else setLoginParam(login)
  }

  const repositories = state.status === 'success' ? state.data.repositories : []

  const visibleRepositories = useMemo(
    () => filterRepositories(repositories, { language, hideForks, sort }),
    [repositories, language, hideForks, sort],
  )

  const languages = useMemo(() => availableLanguages(repositories), [repositories])

  return (
    <div className="app">
      <header className="masthead">
        <h1 className="masthead__title">DevCard</h1>
        <p className="masthead__lead">
          Digite um nome de usuario do GitHub para ver o perfil, a composicao de linguagens e os
          repositorios publicos em uma tela so.
        </p>
      </header>

      <SearchBar
        initialValue={loginParam ?? ''}
        isLoading={state.status === 'loading'}
        onSearch={handleSearch}
      />

      {state.status === 'idle' && (
        <Notice
          title="Comece por um nome de usuario"
          detail="Ele e o que aparece na URL do perfil: github.com/nome-de-usuario."
        />
      )}

      {state.status === 'loading' && <ProfileSkeleton />}

      {state.status === 'error' && (
        <Notice
          {...describeError(state.error)}
          tone={state.error.kind === 'rate-limit' ? 'warn' : 'error'}
        />
      )}

      {state.status === 'success' && (
        <>
          <ProfileCard profile={state.data} />
          <RepositoryList
            repositories={visibleRepositories}
            languages={languages}
            sort={sort}
            language={language}
            hideForks={hideForks}
            onSortChange={setSort}
            onLanguageChange={setLanguage}
            onHideForksChange={setHideForks}
          />
        </>
      )}

      <footer className="footer">
        Dados da API publica do GitHub, sem autenticacao (limite de 60 buscas por hora). Cada busca
        vira um link: copie a URL para compartilhar o perfil.
      </footer>
    </div>
  )
}
