import { useEffect, useState } from 'react'
import { fetchNext, fetchRecommend, fetchTasteText } from '../api/api'

const MODELS = [
    {
        key: 'mf',
        label: '협업 필터링',
        sub: 'Matrix Factorization',
        desc: '평점 패턴을 학습해 비슷한 취향의 사람들이 좋아한 영화를 찾습니다.',
        color: '#46d369',
        fetch: fetchRecommend,
    },
    {
        key: 'seq',
        label: '시퀀스',
        sub: 'SASRec · Transformer',
        desc: '시청 순서를 학습해 지금 흐름에서 다음에 볼 영화를 예측합니다.',
        color: '#f5c518',
        fetch: fetchNext,
    },
    {
        key: 'text',
        label: '콘텐츠',
        sub: 'OpenAI Embedding',
        desc: '제목과 장르의 의미를 벡터로 만들어 내용이 비슷한 영화를 찾습니다.',
        color: '#ff6b35',
        fetch: fetchTasteText,
    },
]

const K = 10

export default function CompareView({ userId }) {
    const [results, setResults] = useState({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setLoading(true)
        Promise.all(MODELS.map((m) => m.fetch(userId, K)))
            .then(([mf, seq, text]) => setResults({ mf, seq, text }))
            .finally(() => setLoading(false))
    }, [userId])

    const overlap = computeOverlap(results)

    return (
        <div className="view compare-view">
            <div className="insight-head">
                <h1>모델 비교</h1>
                <p>
                    같은 유저({userId})에게 세 모델이 각각 무엇을 추천하는지
                    비교합니다. 상위 {K}편 기준이며, 여러 모델이 함께 고른 영화는
                    테두리로 표시됩니다.
                </p>
            </div>

            <div className="overlap-stats">
                <Stat label="세 모델 모두" value={overlap.all} color="#ffffff" />
                <Stat label="두 모델 이상" value={overlap.two} color="var(--accent)" />
                <Stat label="단독 추천" value={overlap.one} color="var(--muted)" />
            </div>

            <div className="compare-grid">
                {MODELS.map((m) => {
                    const items = results[m.key] ?? []
                    const genres = countGenres(items)
                    const decades = countDecades(items)

                    return (
                        <section key={m.key} className="compare-col">
                            <header className="compare-head">
                                <span
                                    className="compare-dot"
                                    style={{ background: m.color }}
                                />
                                <div>
                                    <h2>{m.label}</h2>
                                    <span className="compare-sub">{m.sub}</span>
                                </div>
                            </header>
                            <p className="compare-desc">{m.desc}</p>

                            <ol className="compare-list">
                                {loading
                                    ? Array.from({ length: K }).map((_, i) => (
                                        <li
                                            key={i}
                                            className="compare-item skeleton-item"
                                        />
                                    ))
                                    : items.map((mv, i) => {
                                        const shared =
                                            overlap.counts[mv.movie_id] ?? 1
                                        return (
                                            <li
                                                key={mv.movie_id}
                                                className={
                                                    shared > 1
                                                        ? 'compare-item shared'
                                                        : 'compare-item'
                                                }
                                            >
                                                <span className="ci-rank">
                                                    {i + 1}
                                                </span>
                                                {mv.poster_url ? (
                                                    <img
                                                        className="ci-poster"
                                                        src={mv.poster_url}
                                                        alt=""
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <div className="ci-poster ci-fallback" />
                                                )}
                                                <div className="ci-body">
                                                    <strong>{mv.title}</strong>
                                                    <span className="ci-genres">
                                                        {mv.genres
                                                            .split('|')
                                                            .slice(0, 2)
                                                            .join(' · ')}
                                                    </span>
                                                </div>
                                                {shared > 1 && (
                                                    <span
                                                        className="ci-badge"
                                                        title={`${shared}개 모델이 추천`}
                                                    >
                                                        {shared}
                                                    </span>
                                                )}
                                            </li>
                                        )
                                    })}
                            </ol>

                            {!loading && (
                                <>
                                    <FreqBlock
                                        title="장르 빈도"
                                        rows={genres}
                                        color={m.color}
                                    />
                                    <FreqBlock
                                        title="연대 분포"
                                        rows={decades}
                                        color={m.color}
                                    />
                                </>
                            )}
                        </section>
                    )
                })}
            </div>
        </div>
    )
}

function FreqBlock({ title, rows, color }) {
    if (!rows.length) return null
    const max = Math.max(...rows.map((r) => r.count))

    return (
        <div className="freq-block">
            <h3 className="freq-title">{title}</h3>
            <ul className="freq-list">
                {rows.map((r) => (
                    <li key={r.label} className="freq-row">
                        <span className="freq-label">{r.label}</span>
                        <div className="freq-track">
                            <div
                                className="freq-fill"
                                style={{
                                    width: `${(r.count / max) * 100}%`,
                                    background: color,
                                }}
                            />
                        </div>
                        <span className="freq-count">{r.count}편</span>
                    </li>
                ))}
            </ul>
        </div>
    )
}

function Stat({ label, value, color }) {
    return (
        <div className="stat-box">
            <span className="stat-value" style={{ color }}>
                {value}
            </span>
            <span className="stat-label">{label}</span>
        </div>
    )
}

function computeOverlap(results) {
    const counts = {}
    for (const key of ['mf', 'seq', 'text']) {
        for (const m of results[key] ?? []) {
            counts[m.movie_id] = (counts[m.movie_id] ?? 0) + 1
        }
    }
    const values = Object.values(counts)
    return {
        counts,
        all: values.filter((v) => v === 3).length,
        two: values.filter((v) => v >= 2).length,
        one: values.filter((v) => v === 1).length,
    }
}

function countGenres(items) {
    const table = {}
    for (const m of items) {
        for (const g of m.genres.split('|')) {
            const genre = g.trim()
            if (!genre || genre === '(no genres listed)') continue
            table[genre] = (table[genre] ?? 0) + 1
        }
    }
    return Object.entries(table)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8)
}

function countDecades(items) {
    const table = {}
    for (const m of items) {
        const match = m.title.match(/\((\d{4})\)\s*$/)
        if (!match) continue
        const decade = `${Math.floor(Number(match[1]) / 10) * 10}s`
        table[decade] = (table[decade] ?? 0) + 1
    }
    return Object.entries(table)
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => a.label.localeCompare(b.label))
}