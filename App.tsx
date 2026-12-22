import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { ArrowUp, Github, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { Home, Archive } from './src/Collection'
import { byId, github, loadSetting, navigate, saveSetting, top } from './src/posts'
import type { Theme } from './types'

const Finder = lazy(() => import('./src/Finder'))
const Reader = lazy(() => import('./src/Reader'))
const Atlas = lazy(() => import('./src/Atlas'))
const Profile = lazy(() => import('./src/Profile'))
const Composer = lazy(() => import('./src/Composer'))
const pages = [['home', '首页'], ['archive', '文章'], ['map', '星图'], ['projects', '项目'], ['about', '关于']]
function address() {
  const url = new URL(location.href)
  if (url.searchParams.has('csdn')) {
    url.searchParams.set('post', url.searchParams.get('csdn')!)
    url.searchParams.delete('csdn')
    history.replaceState(history.state, '', url)
  }
  return url.search
}
function readBookmarks(): string[] {
  try {
    const data = JSON.parse(loadSetting('bookmarks', '[]'))
    return Array.isArray(data) ? data.filter(id => byId.has(id)) : []
  } catch { return [] }
}

function Header({ home, active, theme, toggle, find }: {
  home: boolean; active: string; theme: Theme; toggle: () => void; find: () => void
}) {
  const [menu, setMenu] = useState(false)
  useEffect(() => {
    if (!menu) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    const outside = (e: PointerEvent) => { if (!(e.target as HTMLElement).closest('.mast')) setMenu(false) }
    window.addEventListener('keydown', esc)
    document.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('keydown', esc); document.removeEventListener('pointerdown', outside) }
  }, [menu])
  return <header className={'mast' + (home ? ' over' : '')}>
    <div className="wrap bar">
      <a href="/" className="brand" aria-label="Kven Lin 首页"><img src="/mark.svg" width="41" height="36" alt="" />Kven Lin</a>
      <nav aria-label="主导航" id="nav" className={menu ? 'open' : ''}>
        {pages.map(([k, label]) => <a key={k} href={k === 'home' ? '/' : '/?view=' + k} onClick={() => setMenu(false)}
          aria-current={k === active ? 'page' : undefined}>{label}</a>)}
      </nav>
      <div className="utilities">
        <button className="find" aria-label="搜索文章" onClick={() => { setMenu(false); find() }}>
          <Search size={17} /><span>搜索</span><kbd>{/Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</kbd>
        </button>
        <button className="icon" aria-label={theme === 'dark' ? '切换浅色主题' : '切换深色主题'} onClick={toggle}>{theme === 'dark' ? <Sun /> : <Moon />}</button>
        <a className="icon git" href={github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github /></a>
        <button className="icon burger" aria-label={menu ? '关闭导航' : '展开导航'} aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header>
}

class Boundary extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <div className="empty"><p>暂时无法加载内容。</p><button onClick={() => location.reload()}>重新加载</button></div>
    return this.props.children
  }
}
export default function App() {
  const [path, setPath] = useState(address)
  const q = new URLSearchParams(path)
  const id = q.get('post'), post = id ? byId.get(id) : undefined
  const view = id ? 'article' : q.get('view') || 'home'
  const [modal, setModal] = useState('')
  const [theme, setTheme] = useState<Theme>(loadSetting('theme') === 'light' ? 'light' : 'dark')
  const [saved, setSaved] = useState(readBookmarks)
  const toggle = useCallback((key: string) => {
    setSaved(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key])
  }, [])
  const change = useCallback(() => setTheme(t => t === 'dark' ? 'light' : 'dark'), [])
  const find = () => setModal('search')
  const close = useCallback(() => setModal(''), [])
  useEffect(() => saveSetting('bookmarks', JSON.stringify(saved)), [saved])
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    saveSetting('theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0c0d0e' : '#faf9f6')
  }, [theme])
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const route = () => { close(); setPath(address()) }
    function key(e: KeyboardEvent) {
      const meta = e.metaKey || e.ctrlKey
      if (e.isComposing || e.defaultPrevented) return
      if (meta && e.key.toLowerCase() === 'k') { e.preventDefault(); setModal(m => m === 'search' ? '' : 'search') }
      else if (meta && e.code === 'Comma') { e.preventDefault(); setModal(m => m === 'write' ? '' : 'write') }
      else if (meta && e.shiftKey && e.code === 'KeyU') { e.preventDefault(); change() }
      else if (!meta && e.key === '/' && !(e.target as HTMLElement)?.closest('input, textarea, [contenteditable], dialog')) { e.preventDefault(); find() }
    }
    function click(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element)?.closest<HTMLAnchorElement>('a[href]')
      if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin || a.pathname !== '/' || a.hash) return
      e.preventDefault()
      close()
      navigate(a.pathname + a.search)
    }
    window.addEventListener('journal:navigate', route)
    window.addEventListener('popstate', route)
    document.addEventListener('click', click)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('popstate', route)
      window.removeEventListener('journal:navigate', route)
      document.removeEventListener('click', click)
      window.removeEventListener('keydown', key)
    }
  }, [change, close])
  useLayoutEffect(() => {
    const label = post?.title || pages.find(p => p[0] === view)?.[1] || '未找到'
    if (post) void post.load().catch(() => {}) // Start fetching in parallel with the reading UI.
    document.title = (view === 'home' ? '代码山海' : label) + ' · Kven Lin'
    window.scrollTo(0, history.state?.y || 0)
    document.querySelector<HTMLElement>('#content')?.focus({preventScroll: true})
  }, [path])
  const props = { saved, toggle }
  return <>
    <a href="#content" className="skip">跳到正文</a>
    <Header key={'mast-' + path} home={view === 'home'} active={id ? 'archive' : view} theme={theme} toggle={change} find={find} />
    <main key={path} id="content" tabIndex={-1}>
      <Boundary><Suspense fallback={<div role="status" className="pending">加载中…</div>}>
        {view === 'home' ? <Home {...props} /> : view === 'archive' ? <Archive search={find} {...props} /> :
          view === 'map' ? <Atlas /> : view === 'projects' || view === 'about' ? <Profile about={view === 'about'} /> :
          post ? <Reader post={post} theme={theme} {...props} /> :
          <div className="empty"><h1>没有找到这篇内容</h1><a href="/?view=archive">前往文章归档</a></div>}
      </Suspense></Boundary>
    </main>
    <footer className="wrap bottom">
      <span>© {new Date().getFullYear()} Kven Lin</span>
      <a href={github + '/kvenlin.github.io'} target="_blank" rel="noreferrer">站点源码</a>
      <button onClick={top}>回到顶部 <ArrowUp size={14} /></button>
    </footer>
    <Suspense fallback={null}>
      {modal === 'search' && <Finder close={close} />}
      {modal === 'write' && <Composer close={close} />}
    </Suspense>
  </>
}
