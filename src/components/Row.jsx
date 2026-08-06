import { useRef, useState } from 'react'

export default function Row({
                                title,
                                subtitle,
                                movies,
                                loading,
                                showBars,
                                selectedId,
                                onSelect,
                            }) {
    const scroller = useRef(null)
    const [hovered, setHovered] = useState(null)

    function scroll(dir) {
        const el = scroller.current
        if (!el) return
        el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
    }

    return (
        <section className="row">
            <div className="row-head">
                <h2>{title}</h2>
                {subtitle && <span className="row-subtitle">{subtitle}</span>}
            </div>

            <div className="row-wrap">
                <button className="scroll-btn left" onClick={() => scroll(-1)}>
                    ‹
                </button>

                <div className="row-scroller" ref={scroller}>
                    {loading
                        ? Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="tile tile-skeleton" />
                        ))
                        : movies.map((m, i) => (
                            <article
                                key={m.movie_id}
                                className={[
                                    'tile',
                                    hovered === m.movie_id ? 'hovered' : '',
                                    selectedId === m.movie_id ? 'selected' : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                                onMouseEnter={() => setHovered(m.movie_id)}
                                onMouseLeave={() => setHovered(null)}
                                onClick={() => onSelect?.(m)}
                            >
                                <div className="tile-poster">
                                    {m.poster_url ? (
                                        <img src={m.poster_url} alt={m.title} loading="lazy" />
                                    ) : (
                                        <div className="tile-fallback">{m.title.slice(0, 2)}</div>
                                    )}
                                    <span className="tile-rank">{i + 1}</span>
                                </div>

                                <div className="tile-info">
                                    <h3>{m.title}</h3>
                                    <div className="tile-meta">
                                        {m.avg_rating && (
                                            <span className="tile-star">★ {m.avg_rating.toFixed(1)}</span>
                                        )}
                                        <span className="tile-genres">
                        {m.genres.split('|').slice(0, 2).join(' · ')}
                      </span>
                                    </div>

                                    {showBars && (
                                        <div className="tile-bars">
                                            <MiniBar value={m.mf_score} color="var(--mf)" />
                                            <MiniBar value={m.seq_score} color="var(--seq)" />
                                            <MiniBar value={m.text_score} color="var(--text-sig)" />
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))}
                </div>

                <button className="scroll-btn right" onClick={() => scroll(1)}>
                    ›
                </button>
            </div>
        </section>
    )
}

function MiniBar({ value, color }) {
    return (
        <div className="mini-track">
            <div
                className="mini-fill"
                style={{ width: `${(value ?? 0) * 100}%`, background: color }}
            />
        </div>
    )
}