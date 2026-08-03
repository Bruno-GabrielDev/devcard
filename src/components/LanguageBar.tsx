import type { LanguageSlice } from '../lib/types.ts'

interface LanguageBarProps {
  slices: LanguageSlice[]
}

/**
 * Faixa proporcional das linguagens do perfil, nas cores que o proprio
 * GitHub usa. Mostra a composicao tecnica sem exigir leitura de tabela.
 */
export function LanguageBar({ slices }: LanguageBarProps) {
  if (slices.length === 0) {
    return (
      <div className="langbar">
        <p className="langbar__legend">Nenhuma linguagem detectada nos repositorios publicos.</p>
      </div>
    )
  }

  const visible = slices.slice(0, 6)

  return (
    <div className="langbar">
      <div
        className="langbar__track"
        role="img"
        aria-label={`Linguagens mais usadas: ${visible
          .map((slice) => `${slice.language} ${slice.percentage}%`)
          .join(', ')}`}
      >
        {visible.map((slice) => (
          <span
            key={slice.language}
            className="langbar__slice"
            style={{ width: `${slice.percentage}%`, background: slice.color }}
          />
        ))}
      </div>

      <ul className="langbar__legend">
        {visible.map((slice) => (
          <li key={slice.language} className="langbar__item">
            <span className="langbar__dot" style={{ background: slice.color }} />
            {slice.language}
            <span className="langbar__percent">{slice.percentage}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
