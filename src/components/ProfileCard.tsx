import { formatCount, formatJoinDate, normalizeUrl } from '../lib/repositories.ts'
import { summarizeLanguages } from '../lib/languages.ts'
import { LanguageBar } from './LanguageBar.tsx'
import type { Profile } from '../lib/types.ts'

interface ProfileCardProps {
  profile: Profile
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const { user, repositories } = profile
  const languages = summarizeLanguages(repositories)

  return (
    <article className="profile">
      <div className="profile__body">
        <img
          className="profile__avatar"
          src={user.avatar_url}
          alt={`Foto de perfil de ${user.name ?? user.login}`}
          width={88}
          height={88}
        />

        <div>
          <h2 className="profile__name">{user.name ?? user.login}</h2>
          <a className="profile__login" href={user.html_url} target="_blank" rel="noreferrer">
            @{user.login}
          </a>

          {user.bio && <p className="profile__bio">{user.bio}</p>}

          <div className="profile__meta">
            {user.company && <span>{user.company}</span>}
            {user.location && <span>{user.location}</span>}
            {user.blog && (
              <a href={normalizeUrl(user.blog)} target="_blank" rel="noreferrer">
                {user.blog}
              </a>
            )}
            <span>No GitHub desde {formatJoinDate(user.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="stats">
        <div className="stat">
          <span className="stat__value">{formatCount(user.public_repos)}</span>
          <span className="stat__label">Repositorios</span>
        </div>
        <div className="stat">
          <span className="stat__value">{formatCount(user.followers)}</span>
          <span className="stat__label">Seguidores</span>
        </div>
        <div className="stat">
          <span className="stat__value">{formatCount(user.following)}</span>
          <span className="stat__label">Seguindo</span>
        </div>
      </div>

      <LanguageBar slices={languages} />
    </article>
  )
}
