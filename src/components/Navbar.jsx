import { useEffect, useState } from 'react'
import UserPicker from './UserPicker'

const VIEWS = [
    { id: 'home', label: '홈' },
    { id: 'search', label: '검색' },
    { id: 'compare', label: '모델 비교' },
    { id: 'insight', label: '취향 분석' },
]

export default function Navbar({
                                   users,
                                   userId,
                                   onUserChange,
                                   view,
                                   onViewChange,
                                   onTogglePanel,
                               }) {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    return (
        <nav className={scrolled ? 'navbar scrolled' : 'navbar'}>
            <div className="nav-left">
                <span className="logo">MOVIEREC</span>
                {VIEWS.map((v) => (
                    <button
                        key={v.id}
                        className={view === v.id ? 'nav-link active' : 'nav-link'}
                        onClick={() => onViewChange(v.id)}
                    >
                        {v.label}
                    </button>
                ))}
            </div>

            <div className="nav-right">
                <button className="icon-btn" onClick={onTogglePanel} title="추천 설정">
                    ⚙
                </button>
                <UserPicker users={users} userId={userId} onChange={onUserChange} />
            </div>
        </nav>
    )
}