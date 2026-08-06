import { useEffect, useState } from 'react'
import {
    Bar,
    BarChart,
    CartesianGrid,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { fetchEmbeddingSpace, fetchGenres } from '../api/api'
import EmbeddingScene from './EmbeddingScene'

export default function InsightView({ userId }) {
    const [points, setPoints] = useState([])
    const [genres, setGenres] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        setLoading(true)
        Promise.all([fetchEmbeddingSpace(userId, 400), fetchGenres(userId)])
            .then(([p, g]) => {
                setPoints(p)
                setGenres(g)
            })
            .finally(() => setLoading(false))
    }, [userId])

    if (loading) {
        return <div className="view"><p className="loading-text">분석 중...</p></div>
    }

    const watched = points.filter((p) => p.is_watched).length

    return (
        <div className="view insight-view">
            <div className="insight-head">
                <h1>User {userId} 취향 분석</h1>
                <p>
                    인기 영화 {points.length}편 중 <strong>{watched}편</strong> 시청 ·
                    장르 {genres.length}종
                </p>
            </div>

            <section className="viz-block">
                <div className="viz-head">
                    <h2>임베딩 공간</h2>
                    <p>
                        MF가 학습한 영화 벡터를 3차원으로 축소했습니다. 가까이 있을수록
                        비슷한 사람들이 함께 본 영화입니다. 빨간 점이 시청한 작품입니다.
                    </p>
                </div>
                <div className="scene-wrap">
                    <EmbeddingScene points={points} />
                </div>
            </section>

            <div className="chart-grid">
                <section className="viz-block">
                    <div className="viz-head">
                        <h2>장르별 시청 편수</h2>
                    </div>
                    <ResponsiveContainer width="100%" height={340}>
                        <BarChart data={genres} margin={{ left: -18, top: 10 }}>
                            <defs>
                                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ff4757" stopOpacity={1} />
                                    <stop offset="55%" stopColor="#e50914" stopOpacity={0.95} />
                                    <stop offset="100%" stopColor="#7d0509" stopOpacity={0.85} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#2a2a2a"
                                vertical={false}
                            />
                            <XAxis
                                dataKey="genre"
                                stroke="#a0a0a0"
                                fontSize={11}
                                angle={-35}
                                textAnchor="end"
                                height={70}
                                interval={0}
                                tickLine={false}
                                axisLine={{ stroke: '#2a2a2a' }}
                            />
                            <YAxis
                                stroke="#a0a0a0"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                            />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                                contentStyle={{
                                    background: '#141414',
                                    border: '1px solid #2a2a2a',
                                    borderRadius: 8,
                                }}
                            />
                            <Bar
                                dataKey="count"
                                fill="url(#barGradient)"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={46}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </section>

                <section className="viz-block">
                    <div className="viz-head">
                        <h2>장르별 평균 평점</h2>
                    </div>
                    <ResponsiveContainer width="100%" height={340}>
                        <RadarChart data={genres.slice(0, 8)}>
                            <defs>
                                <radialGradient id="radarGradient">
                                    <stop offset="0%" stopColor="#46d369" stopOpacity={0.65} />
                                    <stop offset="100%" stopColor="#0d7a3a" stopOpacity={0.15} />
                                </radialGradient>
                            </defs>
                            <PolarGrid stroke="#2a2a2a" />
                            <PolarAngleAxis dataKey="genre" stroke="#a0a0a0" fontSize={11} />
                            <PolarRadiusAxis domain={[0, 5]} stroke="#2a2a2a" fontSize={10} />
                            <Radar
                                dataKey="avg_rating"
                                stroke="#46d369"
                                strokeWidth={2}
                                fill="url(#radarGradient)"
                            />
                            <Tooltip
                                contentStyle={{
                                    background: '#141414',
                                    border: '1px solid #2a2a2a',
                                    borderRadius: 8,
                                }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </section>
            </div>
        </div>
    )
}