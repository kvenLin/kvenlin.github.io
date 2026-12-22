import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, lazy, Suspense } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, Check, ChevronLeft, ChevronRight, Clock3, Link, List, Maximize2, MessageSquare, Minus, Plus, WrapText, X } from 'lucide-react'
import { Save } from './Collection'
import { archive, loadSetting, posts, publication, saveSetting, top, topicLink, type Body, type Post } from './posts'
import type { Theme } from '../types'
import './reading.css'

const Discussion = lazy(() => import('@giscus/react'))
const Markup = React.memo(function Markup({html}: {html: string}) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
})
type Photo = { url: string; alt: string }

function Lightbox({ list, initial, close }: { list: Photo[]; initial: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [n, set] = useState(initial)
  const [large, zoom] = useState(false)
  const step = (d: number) => { set(prev => (prev + d + list.length) % list.length); zoom(false) }
  useLayoutEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return <dialog className="lightbox" ref={ref} aria-label="图片预览" onCancel={close}
    onKeyDown={e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1) }}>
    <div className="photo-bar">
      <span>{n+1} / {list.length}</span>
      <button className="icon" onClick={() => zoom(!large)} aria-label="切换原图大小"><Maximize2 /></button>
      <button className="icon" aria-label="关闭预览" onClick={close}><X /></button>
    </div>
    <div className={'photo' + (large ? ' actual' : '')} onClick={e => e.currentTarget === e.target && close()}>
      <img key={n} src={list[n].url} alt={list[n].alt} onClick={() => zoom(!large)} />
    </div>
    {list.length > 1 && <>
      <button className="icon prev" onClick={() => step(-1)} aria-label="上一张"><ChevronLeft /></button>
      <button className="icon next" onClick={() => step(1)} aria-label="下一张"><ChevronRight /></button>
    </>}
  </dialog>
}

function Outline({ toc, select, current }: {toc: Body['toc']; select: (id:string) => void; current: string}) {
  const active = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const b = active.current, parent = b?.parentElement
    if (b && parent && (b.offsetTop < parent.scrollTop || b.offsetTop + b.offsetHeight > parent.scrollTop + parent.clientHeight)) {
      parent.scrollTop = b.offsetTop - parent.clientHeight / 2
    }
  }, [current])
  const depth = Math.min(...toc.map(t => t.level))
  return <nav className="toc" aria-label="本文目录">
    {toc.map(t => <button key={t.id} ref={t.id === current ? active : null} className={t.id === current ? 'here' : ''}
      style={{paddingLeft: 12 + (t.level - depth) * 14}} onClick={() => select(t.id)}>{t.text}</button>)}
  </nav>
}
type Props = { post: Post; saved: string[]; toggle: (id: string) => void; theme: Theme }
export default function Reader({ post, saved, toggle, theme }: Props) {
  const [body, setBody] = useState<Body>()
  const [failed, setFailed] = useState(false)
  const [current, setCurrent] = useState('')
  const [size, setSize] = useState(() => Number(loadSetting('reading-size', '17')))
  const [wrap, setWrap] = useState(loadSetting('wrap') === 'yes')
  const [copied, setCopied] = useState('')
  const [comments, setComments] = useState(false)
  const [photo, setPhoto] = useState<{list: Photo[]; initial: number}>()
  const progress = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLElement>(null)
  const mobile = useRef<HTMLDialogElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)
  const [outline, setOutline] = useState(false)
  const [pct, setPct] = useState(0)
  const pos = posts.indexOf(post)
  const more = useMemo(() => posts.filter(p => p !== post && p.topic === post.topic).sort((a,b) =>
    b.tags.filter(t => post.tags.includes(t)).length - a.tags.filter(t => post.tags.includes(t)).length
  ).slice(0,3),[post])
  useEffect(() => {
    let alive = true
    post.load().then(doc => { if (alive) setBody(doc) }).catch(() => setFailed(true))
    return () => { alive = false }
  }, [post])
  useLayoutEffect(() => {
    if (!body) return
    const target = document.getElementById(decodeURIComponentSafe(location.hash.slice(1)))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, history.state?.y || 0)
    const nodes = body.toc.map(h => document.getElementById(h.id)).filter(Boolean) as HTMLElement[]
    let raf = 0, offsets: number[] = [], end = 0, last = 0
    function update() {
      raf = 0
      const line = scrollY + 130
      if (Math.abs(scrollY - last) > 10 || scrollY < 30) {
        toolbar.current?.classList.toggle('out', scrollY > 120 && scrollY > last && scrollY + innerHeight < end)
        last = scrollY
      }
      let i = 0
      while (i < offsets.length - 1 && line >= offsets[i + 1]) i++
      setCurrent(nodes[i]?.id || '')
      const ratio = Math.max(0, Math.min(1, scrollY / Math.max(1, end - innerHeight)))
      if (progress.current) progress.current.style.transform = 'scaleX(' + ratio + ')'
      setPct(Math.round(ratio * 100))
    }
    function scroll() { if (!raf) raf = requestAnimationFrame(update) }
    const observer = new ResizeObserver(() => {
      offsets = nodes.map(node => node.getBoundingClientRect().top + scrollY)
      end = text.current!.getBoundingClientRect().bottom + scrollY
      scroll()
    })
    observer.observe(text.current!)
    window.addEventListener('scroll', scroll, {passive:true})
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', scroll)
      cancelAnimationFrame(raf)
    }
  }, [body])
  useEffect(() => { if (outline) mobile.current?.showModal(); else mobile.current?.close() }, [outline])
  function jump(id: string) {
    setOutline(false)
    history.replaceState(history.state, '', post.href + '#' + encodeURIComponent(id))
    document.getElementById(id)?.scrollIntoView()
    setCurrent(id)
  }
  function resize(n: number) { setSize(n); saveSetting('reading-size', String(n)) }
  function inspect(el: Element) {
    if (el instanceof HTMLImageElement) {
      const imgs = Array.from(text.current!.querySelectorAll('img'))
      setPhoto({list: imgs.map(img => ({url: img.src, alt: img.alt})), initial: imgs.indexOf(el)})
    }
  }
  async function actions(e: React.MouseEvent) {
    const el = e.target as HTMLElement
    inspect(el)
    if (!el.matches('.copy-code')) return
    const value = el.closest('.snippet')?.querySelector('code')?.textContent || ''
    try { await navigator.clipboard.writeText(value); el.textContent = '已复制' }
    catch { el.textContent = '请手动复制' }
    setTimeout(() => { el.textContent = '复制' }, 1900)
  }
  async function share() {
    try { await navigator.clipboard.writeText(location.origin + post.href); setCopied('已复制链接') }
    catch { setCopied('请复制地址栏链接') }
    setTimeout(() => setCopied(''), 2000)
  }
  const tools = <>
    <Save post={post} saved={saved} toggle={toggle} />
    <button className="icon" aria-label="复制文章链接" title="复制文章链接" onClick={share}>{copied ? <Check /> : <Link />}</button>
    <button className="icon" aria-label="代码自动换行" title="代码自动换行" aria-pressed={wrap} onClick={() => {setWrap(!wrap); saveSetting('wrap',wrap?'no':'yes')}}><WrapText /></button>
    <button className="icon" aria-label="减小字号" title="减小字号" disabled={size <= 15} onClick={() => resize(size-1)}><Minus /></button>
    <button className="icon" aria-label="增大字号" title="增大字号" disabled={size >= 22} onClick={() => resize(size+1)}><Plus /></button>
    <button className="icon" aria-label="回到文章顶部" title="回到文章顶部" onClick={top}><ArrowUp /></button>
  </>
  return <div className="wrap reading">
    <div className="progress" ref={progress} />
    <div className="rail"><div>{tools}</div></div>
    <div className="story">
      <article>
        <header className="article-head">
          <a className="back" href={archive} onClick={e => {
            if (!e.ctrlKey && !e.metaKey && !e.shiftKey && history.state?.from && !history.state.from.includes('post=')) {
              e.preventDefault(); history.back()
            }
          }}><ArrowLeft size={16} />返回列表</a>
          <h1>{post.title}</h1>
          <div className="meta">
            <a href={topicLink(post.topic)}>{post.topic}</a><b />
            <time dateTime={post.date}>{publication(post)}</time><b />
            <Clock3 size={14} />{post.minutes} 分钟阅读
          </div>
        </header>
        <section className={wrap ? 'wrapped' : ''} style={{fontSize: size}} ref={text} onClick={actions}
          onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof HTMLImageElement) { e.preventDefault(); inspect(e.target) } }}>
          {body ? <Markup html={body.html} /> : failed ? <p className="empty">暂时无法加载文章。<button onClick={() => location.reload()}>重新加载</button></p> : <div className="pending">加载中…</div>}
        </section>
        <div className="tags">{post.tags.map(t => <a key={t} href={archive + '&tag=' + encodeURIComponent(t)}>#{t}</a>)}</div>
      </article>
      <nav className="neighbors" aria-label="相邻文章">
        {posts[pos+1] && <a href={posts[pos+1].href}><small><ArrowLeft size={15} />较早一篇</small>{posts[pos+1].title}</a>}
        {posts[pos-1] && <a href={posts[pos-1].href}><small>较新一篇<ArrowRight size={15} /></small>{posts[pos-1].title}</a>}
      </nav>
      <section className="discussion">
        <button onClick={() => setComments(!comments)} aria-expanded={comments}><MessageSquare size={17} />{comments ? '收起评论' : '查看与发表评论'}</button>
        {comments && <Suspense fallback={<p>加载评论…</p>}>
          <Discussion repo="kvenLin/kvenlin.github.io" repoId="R_kgDOQddnOQ" category="Announcements" categoryId="DIC_kwDOQddnOc4CzJfK"
            mapping="specific" term={post.term} strict="0" reactionsEnabled="1" emitMetadata="0" inputPosition="top" theme={theme === 'light' ? 'light' : 'transparent_dark'} lang="zh-CN" />
        </Suspense>}
      </section>
    </div>
    <aside className="side"><div>
      {body?.toc.length ? <><h2>本文目录 <span>{pct}%</span></h2><Outline toc={body.toc} current={current} select={jump} /></> :
        <><h2>同主题文章</h2>{more.map(p => <a key={p.id} href={p.href}>{p.title}</a>)}</>}
    </div></aside>
    <div className="mobile-tools" ref={toolbar}>
      {body?.toc.length ? <button className="icon" aria-label="文章目录" onClick={() => setOutline(true)}><List /></button> : null}
      {tools}
    </div>
    {body && <dialog ref={mobile} className="toc-dialog" onCancel={() => setOutline(false)} onClick={e => e.target === mobile.current && setOutline(false)}>
      <div><h2>本文目录<button className="icon" onClick={() => setOutline(false)} aria-label="关闭目录"><X /></button></h2>
        <Outline toc={body.toc} current={current} select={jump} />
      </div>
    </dialog>}
    {photo && <Lightbox {...photo} close={() => setPhoto(undefined)} />}
    {copied && <span role="status" className="toast">{copied}</span>}
  </div>
}
function decodeURIComponentSafe(s: string) { try { return decodeURIComponent(s) } catch { return '' } }
