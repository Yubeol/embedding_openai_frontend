import { useState } from 'react'
import { searchMovies } from '../api/api'

const EXAMPLES = [
    'space adventure with aliens',
    '80년대 코미디',
    'dark psychological thriller',
    'animated family movie',
]

export default function SearchView() {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)

    async function run(q = query) {
        if (!q.trim()) return
        setQuery(q)
        setLoading(true)
        try {
            setResults(await searchMovies(q, 20))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="view search-view">
            <div className="search-box">
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && run()}
                    placeholder="어떤 영화를 찾으세요?"
                    autoFocus
                />
                <button className="primary" onClick={() => run()}>
                    검색
                </button>
            </div>

            <div className="examples">
                {EXAMPLES.map((e) => (
                    <button key={e} className="example" onClick={() => run(e)}>
                        {e}
                    </button>
                ))}
            </div>

            {loading && <p className="loading-text">검색 중...</p>}

            <div className="search-results">
                {results.map((r, i) => (
                    <div key={r.movie_id} className="result-row">
                        <span className="result-rank">{i + 1}</span>
                        <span className="result-title">{r.content}</span>
                        <span className="result-score">{(r.score * 100).toFixed(1)}%</span>
                    </div>
                ))}
            </div>
        </div>
    )
}