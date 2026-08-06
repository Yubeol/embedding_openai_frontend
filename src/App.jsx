import { useEffect, useState } from 'react'
import {
  fetchHybrid,
  fetchNext,
  fetchRecommend,
  fetchSimilarUsers,
  fetchTasteText,
  fetchUsers,
  searchMovies,
} from './api/api'
import Hero from './components/Hero'
import Row from './components/Row'
import Navbar from './components/Navbar'
import SearchView from './components/SearchView'
import InsightView from './components/InsightView'
import WeightPanel from './components/WeightPanel'
import CompareView from './components/CompareView'
import './App.css'

export default function App() {
  const [users, setUsers] = useState([])
  const [userId, setUserId] = useState(426)
  const [view, setView] = useState('home')
  const [weights, setWeights] = useState({ mf: 0.4, seq: 0.4, text: 0.2 })
  const [panelOpen, setPanelOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  const [hybrid, setHybrid] = useState([])
  const [mf, setMf] = useState([])
  const [seq, setSeq] = useState([])
  const [content, setContent] = useState([])
  const [similar, setSimilar] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers().then(setUsers).catch(() => {})
  }, [])

  useEffect(() => {
    if (view !== 'home') return
    loadAll()
  }, [userId, view, weights])

  async function loadAll() {
    setLoading(true)
    setSelected(null)
    try {
      const [h, m, s, c, u] = await Promise.all([
        fetchHybrid(userId, 18, weights),
        fetchRecommend(userId, 18),
        fetchNext(userId, 18),
        fetchTasteText(userId, 18),
        fetchSimilarUsers(userId, 8),
      ])
      setHybrid(h)
      setMf(m)
      setSeq(s)
      setContent(c)
      setSimilar(u)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  function pickMovie(movie) {
    setSelected(movie)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const heroMovie = selected ?? hybrid[0]

  return (
      <div className="app">
        <Navbar
            users={users}
            userId={userId}
            onUserChange={setUserId}
            view={view}
            onViewChange={setView}
            onTogglePanel={() => setPanelOpen((v) => !v)}
        />

        {panelOpen && (
            <WeightPanel
                weights={weights}
                onChange={setWeights}
                onClose={() => setPanelOpen(false)}
            />
        )}

        {view === 'home' && (
            <>
              <Hero
                  movie={heroMovie}
                  loading={loading}
                  isPinned={selected != null}
                  onReset={() => setSelected(null)}
              />

              <main className="rows">
                <Row
                    title={`${userId}님을 위한 추천`}
                    subtitle="세 신호를 종합한 결과"
                    movies={hybrid}
                    loading={loading}
                    showBars
                    selectedId={heroMovie?.movie_id}
                    onSelect={pickMovie}
                />
                <Row
                    title="비슷한 취향의 사람들이 좋아한"
                    subtitle="Matrix Factorization"
                    movies={mf}
                    loading={loading}
                    selectedId={heroMovie?.movie_id}
                    onSelect={pickMovie}
                />
                <Row
                    title="다음에 보면 좋을 작품"
                    subtitle="Transformer · SASRec"
                    movies={seq}
                    loading={loading}
                    selectedId={heroMovie?.movie_id}
                    onSelect={pickMovie}
                />
                <Row
                    title="이런 내용의 영화"
                    subtitle="OpenAI 임베딩 기반"
                    movies={content}
                    loading={loading}
                    selectedId={heroMovie?.movie_id}
                    onSelect={pickMovie}
                />

                {similar.length > 0 && (
                    <section className="user-row-section">
                      <h2>취향이 비슷한 사용자</h2>
                      <div className="user-chips">
                        {similar.map((s) => (
                            <button
                                key={s.user_id}
                                className="user-chip"
                                onClick={() => setUserId(s.user_id)}
                            >
                              <span className="chip-id">{s.user_id}</span>
                              <span className="chip-score">
                        {(s.score * 100).toFixed(0)}%
                      </span>
                            </button>
                        ))}
                      </div>
                    </section>
                )}
              </main>
            </>
        )}

        {view === 'search' && <SearchView />}
        {view === 'compare' && <CompareView userId={userId} />}
        {view === 'insight' && <InsightView userId={userId} />}
      </div>
  )
}