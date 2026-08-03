import { languageColor } from '../lib/languages.ts'
import { formatCount, formatRelativeDate } from '../lib/repositories.ts'
import type { GitHubRepository, RepositorySort } from '../lib/types.ts'

interface RepositoryListProps {
  repositories: GitHubRepository[]
  languages: string[]
  sort: RepositorySort
  language: string | null
  hideForks: boolean
  onSortChange: (sort: RepositorySort) => void
  onLanguageChange: (language: string | null) => void
  onHideForksChange: (hideForks: boolean) => void
}

const SORT_LABELS: Record<RepositorySort, string> = {
  stars: 'Mais estrelas',
  updated: 'Atualizados recentemente',
  name: 'Nome (A-Z)',
}

export function RepositoryList({
  repositories,
  languages,
  sort,
  language,
  hideForks,
  onSortChange,
  onLanguageChange,
  onHideForksChange,
}: RepositoryListProps) {
  return (
    <section aria-labelledby="repos-heading">
      <div className="toolbar">
        <h2 className="toolbar__heading" id="repos-heading">
          Repositorios ({repositories.length})
        </h2>

        <label className="control">
          Linguagem
          <select
            className="control__select"
            value={language ?? ''}
            onChange={(event) => onLanguageChange(event.target.value || null)}
          >
            <option value="">Todas</option>
            {languages.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="control">
          Ordenar por
          <select
            className="control__select"
            value={sort}
            onChange={(event) => onSortChange(event.target.value as RepositorySort)}
          >
            {(Object.keys(SORT_LABELS) as RepositorySort[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>

        <label className="control">
          <input
            type="checkbox"
            checked={hideForks}
            onChange={(event) => onHideForksChange(event.target.checked)}
          />
          Esconder forks
        </label>
      </div>

      {repositories.length === 0 ? (
        <div className="notice">
          <p className="notice__title">Nenhum repositorio com esses filtros</p>
          <p className="notice__detail">Troque a linguagem ou volte a mostrar os forks.</p>
        </div>
      ) : (
        <ul className="repos">
          {repositories.map((repository) => (
            <li key={repository.id} className="repo">
              <div className="repo__top">
                <h3 className="repo__name">
                  <a href={repository.html_url} target="_blank" rel="noreferrer">
                    {repository.name}
                  </a>
                </h3>
                {repository.fork && <span className="repo__badge">fork</span>}
                {repository.archived && <span className="repo__badge">arquivado</span>}
              </div>

              {repository.description && (
                <p className="repo__description">{repository.description}</p>
              )}

              <div className="repo__footer">
                {repository.language && (
                  <span className="repo__language">
                    <span
                      className="langbar__dot"
                      style={{ background: languageColor(repository.language) }}
                    />
                    {repository.language}
                  </span>
                )}
                <span className="repo__metric">
                  {formatCount(repository.stargazers_count)} estrelas
                </span>
                <span className="repo__metric">{formatCount(repository.forks_count)} forks</span>
                <span>Atualizado {formatRelativeDate(repository.updated_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
