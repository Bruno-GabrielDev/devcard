import { useState, type FormEvent } from 'react'

const SUGGESTIONS = ['torvalds', 'gaearon', 'Bruno-GabrielDev'] as const

interface SearchBarProps {
  initialValue: string
  isLoading: boolean
  onSearch: (login: string) => void
}

export function SearchBar({ initialValue, isLoading, onSearch }: SearchBarProps) {
  const [value, setValue] = useState<string>(initialValue)

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const login = value.trim()
    if (login) onSearch(login)
  }

  const handleSuggestion = (login: string): void => {
    setValue(login)
    onSearch(login)
  }

  return (
    <>
      <form className="search" onSubmit={handleSubmit} role="search">
        <div className="search__field">
          <span className="search__prefix" aria-hidden="true">
            @
          </span>
          <label className="visually-hidden" htmlFor="login">
            Nome de usuario no GitHub
          </label>
          <input
            id="login"
            className="search__input"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="nome-de-usuario"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <button type="submit" className="button" disabled={isLoading || !value.trim()}>
          {isLoading ? 'Buscando...' : 'Buscar perfil'}
        </button>
      </form>

      <div className="search__suggestions">
        <span>Experimente:</span>
        {SUGGESTIONS.map((login) => (
          <button key={login} type="button" className="chip" onClick={() => handleSuggestion(login)}>
            @{login}
          </button>
        ))}
      </div>
    </>
  )
}
