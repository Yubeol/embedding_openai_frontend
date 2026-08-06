export default function Hero({ movie, loading, isPinned, onReset }) {
    if (loading || !movie) {
        return <div className="hero hero-skeleton" />
    }

    const bg = movie.backdrop_url || movie.poster_url

    return (
        <header className="hero">
            {bg && (
                <img
                    key={movie.movie_id}
                    className="hero-bg"
                    src={bg}
                    alt=""
                />
            )}
            <div className="hero-fade" />
            <div className="hero-fade-bottom" />

            <div className="hero-content" key={movie.movie_id}>
                <div className="hero-badge-row">
          <span className="hero-badge">
            {isPinned ? '선택한 작품' : '오늘의 추천 1위'}
          </span>
                    {isPinned && (
                        <button className="hero-reset" onClick={onReset}>
                            추천 1위로 돌아가기
                        </button>
                    )}
                </div>

                <h1>{movie.title}</h1>

                <div className="hero-meta">
                    {movie.avg_rating && (
                        <span className="hero-rating">★ {movie.avg_rating.toFixed(1)}</span>
                    )}
                    <span>{movie.genres.split('|').slice(0, 3).join(' · ')}</span>
                    <span className="hero-count">{movie.rating_count}명 평가</span>
                </div>

                {movie.overview && <p className="hero-overview">{movie.overview}</p>}

                <div className="hero-signals">
                    <Signal label="협업 필터링" value={movie.mf_score} color="var(--mf)" />
                    <Signal label="시퀀스" value={movie.seq_score} color="var(--seq)" />
                    <Signal label="콘텐츠" value={movie.text_score} color="var(--text-sig)" />
                </div>
            </div>
        </header>
    )
}

function Signal({ label, value, color }) {
    if (value == null) return null
    return (
        <div className="hero-signal">
            <span className="signal-label">{label}</span>
            <div className="signal-track">
                <div
                    className="signal-fill"
                    style={{ width: `${value * 100}%`, background: color }}
                />
            </div>
            <span className="signal-value">{value.toFixed(2)}</span>
        </div>
    )
}