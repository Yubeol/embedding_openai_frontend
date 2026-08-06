const SIGNALS = [
    { key: 'mf', label: '협업 필터링', desc: '비슷한 취향의 사람들', color: 'var(--mf)' },
    { key: 'seq', label: '시퀀스', desc: '시청 흐름의 다음', color: 'var(--seq)' },
    { key: 'text', label: '콘텐츠', desc: '내용이 비슷한 영화', color: 'var(--text-sig)' },
]

const PRESETS = [
    { label: '균형', w: { mf: 0.4, seq: 0.4, text: 0.2 } },
    { label: '취향 중심', w: { mf: 1, seq: 0, text: 0 } },
    { label: '흐름 중심', w: { mf: 0, seq: 1, text: 0 } },
    { label: '내용 중심', w: { mf: 0, seq: 0, text: 1 } },
]

export default function WeightPanel({ weights, onChange, onClose }) {
    return (
        <div className="panel-overlay" onClick={onClose}>
            <div className="panel" onClick={(e) => e.stopPropagation()}>
                <div className="panel-head">
                    <h3>추천 신호 조절</h3>
                    <button className="close-btn" onClick={onClose}>
                        ✕
                    </button>
                </div>

                <div className="presets">
                    {PRESETS.map((p) => (
                        <button key={p.label} className="preset" onClick={() => onChange(p.w)}>
                            {p.label}
                        </button>
                    ))}
                </div>

                {SIGNALS.map(({ key, label, desc, color }) => (
                    <div key={key} className="panel-slider">
                        <div className="panel-slider-head">
                            <span className="dot" style={{ background: color }} />
                            <div>
                                <strong>{label}</strong>
                                <p>{desc}</p>
                            </div>
                            <span className="panel-value">{weights[key].toFixed(1)}</span>
                        </div>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.1"
                            value={weights[key]}
                            onChange={(e) =>
                                onChange({ ...weights, [key]: Number(e.target.value) })
                            }
                            style={{ accentColor: color }}
                        />
                    </div>
                ))}
            </div>
        </div>
    )
}