import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { navigate, posts } from './posts'

export default function Finder({ close }: {close: () => void}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState<Record<string,string>>()
  const [failed, setFailed] = useState(false)
  const [input, setInput] = useState('')
  const [cursor, setCursor] = useState(0)
  const query = input.trim().toLowerCase()
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    node.querySelector('input')?.focus()
    import('./fullText').then(m => setIndex(m.default)).catch(() => setFailed(true))
    return () => node.close()
  }, [])
  const matches = useMemo(() => {
    if (!query) return posts.filter(p => !p.tags.includes('draft')).slice(0, 6).map(p => ({ p, score: 1 }))
    const parts = query.split(/\s+/)
    return posts.map(p => {
      const title = p.title.toLowerCase(), tags = [p.topic, ...p.categories, ...p.tags].join(' ').toLowerCase()
      let score = 0
      for (const part of parts) {
        if (title.includes(part)) score += 10
        else if (tags.includes(part)) score += 5
        else if (index?.[p.key]?.includes(part)) score++
        else return { p, score: 0 }
      }
      return { p, score }
    }).filter(r => r.score).sort((a,b) => b.score - a.score)
  }, [query, index])
  useEffect(() => { ref.current?.querySelector('#result-' + cursor)?.scrollIntoView({block: 'nearest'}) }, [cursor, query])
  return <dialog aria-label="搜索文章" ref={ref} className="finder" onCancel={close} onClick={e => { if (e.target === ref.current) close() }}>
    <div>
      <div className="searchbox"><Search size={21} />
        <input role="combobox" aria-expanded="true" aria-controls="results" aria-label="搜索标题、标签或正文" autoComplete="off"
          aria-activedescendant={matches.length ? 'result-' + cursor : undefined}
          placeholder="搜索标题、标签或正文…" value={input} onChange={e => { setInput(e.target.value); setCursor(0) }}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing || !matches.length) return
            if (e.key === 'Enter') { e.preventDefault(); close(); navigate(matches[cursor].p.href) }
            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault()
              setCursor((cursor + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length)
            }
          }} />
        <button className="icon" aria-label="关闭搜索" onClick={close}><X /></button>
      </div>
      <div className="finder-label" aria-live="polite">{query ? matches.length + ' 篇匹配文章' : '最近更新'}
        {failed ? ' · 正文索引不可用' : !index && query ? ' · 正在搜索正文' : ''}</div>
      <div id="results" role="listbox" aria-label="结果">
        {matches.map(({p}, i) => <a key={p.id} id={'result-' + i} role="option" aria-selected={cursor === i} href={p.href}>
          <div><strong>{p.title}</strong><small>{p.topic}　·　{p.date.slice(0,10)}</small></div><ArrowUpRight size={18} />
        </a>)}
        {!matches.length && index && <p className="no-match">没有匹配的文章，试试 MCP、JVM 或 Docker。</p>}
      </div>
      <div className="hint">↑↓ 选择　 Enter 打开　 Esc 关闭</div>
    </div>
  </dialog>
}
