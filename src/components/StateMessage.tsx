interface NoticeProps {
  title: string
  detail: string
  tone?: 'neutral' | 'error' | 'warn'
}

export function Notice({ title, detail, tone = 'neutral' }: NoticeProps) {
  return (
    <div className="notice" data-tone={tone} role={tone === 'error' ? 'alert' : undefined}>
      <p className="notice__title">{title}</p>
      <p className="notice__detail">{detail}</p>
    </div>
  )
}

/** Esqueleto exibido enquanto a API responde, no lugar de um spinner solto. */
export function ProfileSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton" style={{ width: 88, height: 88, borderRadius: '50%' }} />
      <div className="skeleton-lines">
        <div className="skeleton" style={{ height: 20, width: '40%' }} />
        <div className="skeleton" style={{ height: 14, width: '25%' }} />
        <div className="skeleton" style={{ height: 14, width: '70%' }} />
        <div className="skeleton" style={{ height: 14, width: '55%' }} />
      </div>
    </div>
  )
}
