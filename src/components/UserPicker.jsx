
import { useEffect, useRef, useState } from 'react'

export default function UserPicker({ users, userId, onChange }) {
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [cursor, setCursor] = useState(0)
    const wrapRef = useRef(null)
    const inputRef = useRef(null)

    const filtered = query
        ? users.filter((u) => String(u).includes(query)).slice(0, 50)
        : users.slice(0, 50)

    useEffect(() => {
        function onClickOutside(e) {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false)
                setQuery('')
            }
        }
        document.addEventListener('mousedown', onClickOutside)
        return () => document.removeEventListener('mousedown', onClickOutside)
    }, [])

    useEffect(() => {
        if (open) inputRef.current?.focus()
    }, [open])

    useEffect(() => {
        setCursor(0)
    }, [query])

    function pick(u) {
        onChange(u)
        setOpen(false)
        setQuery('')
    }

    function onKeyDown(e) {
        if (e.key === 'ArrowDown') {
            e.preventDefault()
            setCursor((c) => Math.min(c + 1, filtered.length - 1))
        } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setCursor((c) => Math.max(c - 1, 0))
        } else if (e.key === 'Enter') {
            e.preventDefault()
            if (filtered[cursor]) pick(filtered[cursor])
        } else if (e.key === 'Escape') {
            setOpen(false)
            setQuery('')
        }
    }

    return (
        <div className="user-picker" ref={wrapRef}>
            <button className="picker-trigger" onClick={() => setOpen((v) => !v)}>
                <span>User {userId}</span>
                <span className="caret">{open ? '▴' : '▾'}</span>
            </button>

            {open && (
                <div className="picker-dropdown">
                    <input
                        ref={inputRef}
                        className="picker-input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value.replace(/\D/g, ''))}
                        onKeyDown={onKeyDown}
                        placeholder="유저 ID 검색"
                        inputMode="numeric"
                    />

                    <div className="picker-list">
                        {filtered.length === 0 && (
                            <div className="picker-empty">일치하는 유저가 없습니다</div>
                        )}
                        {filtered.map((u, i) => (
                            <button
                                key={u}
                                className={[
                                    'picker-item',
                                    u === userId ? 'current' : '',
                                    i === cursor ? 'cursor' : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                                onMouseEnter={() => setCursor(i)}
                                onClick={() => pick(u)}
                            >
                                User {u}
                                {u === userId && <span className="picker-check">✓</span>}
                            </button>
                        ))}
                    </div>

                    <div className="picker-foot">
                        {query
                            ? `${filtered.length}명 검색됨`
                            : `전체 ${users.length}명`}
                    </div>
                </div>
            )}
        </div>
    )
}