import React, { useState } from 'react'
import { ArrowRight, ArrowUpRight, Bookmark, Clock3, Orbit, Search, Star, X, CalendarDays, ArrowDownWideNarrow, ArrowUpWideNarrow } from 'lucide-react'
import { archive, byId, day, posts, topicLink, topics, type Post } from './posts'
import Scenery from './Scenery'

type Saved = { saved: string[]; toggle: (id: string) => void }
const highlights = [
  ['145864179', 'mcp', 'MCP 协议', 'AI 应用'],
  ['145600702', 'http', 'HTTP/3 原理解析和实战应用', '网络协议'],
  ['134432461', 'spring', 'Spring Boot 初始化', '源码解析']
]

export function Save({ post, saved, toggle }: Saved & {post: Post}) {
  const on = saved.includes(post.id)
  return <button className={'save icon' + (on ? ' saved' : '')} aria-label={on ? '取消收藏' : '收藏文章'} title={on ? '取消收藏' : '收藏文章'} aria-pressed={on}
    onClick={() => toggle(post.id)}><Bookmark fill={on ? 'currentColor' : 'none'} /></button>
}

export function Row({ post, ...rest }: Saved & { post: Post }) {
  return <div className="entry">
    <a href={post.href}>
      <time dateTime={post.date}>{day(post)}</time>
      <strong>{post.title}</strong>
      <span className="category">{post.topic}</span>
      <span className="minutes">{post.minutes} 分钟</span>
    </a>
    <Save post={post} {...rest} />
  </div>
}

export function Home(props: Saved) {
  return <>
    <Scenery />
    <div className="wrap front">
      <section aria-label="精选文章">
        <div className="section-title">
          <h2><Star size={20} />精选文章</h2>
          <a href={archive}>全部文章 <span>{posts.length}</span> <ArrowRight size={16} /></a>
        </div>
        <div className="features">
          {highlights.map(([id, img, title, tag]) => {
            const p = byId.get(id)
            if (!p) return null
            return <article className="feature" key={id}>
              <a href={p.href}>
                <div className="cover"><img alt="" src={'/art/' + img + '.webp'} width="864" height="393" /><span>{tag}</span></div>
                <div className="feature-text">
                  <h3>{title}<ArrowUpRight size={19} /></h3>
                  <div className="meta"><time dateTime={p.date}>{day(p)}</time><b /><Clock3 size={13} />{p.minutes} 分钟阅读</div>
                </div>
              </a>
              <Save post={p} {...props} />
            </article>
          })}
        </div>
      </section>
      <section className="recent">
        <div className="section-title">
          <h2><Clock3 size={20} />最近更新</h2>
          <a href={archive + '&saved=1'}><Bookmark size={15} />我的收藏 <span>{props.saved.length}</span></a>
        </div>
        {posts.filter(p => !p.tags.includes('draft')).slice(0, 7).map(p => <Row post={p} key={p.id} {...props} />)}
        <a className="more" href={archive}>浏览全部 {posts.length} 篇文章 <ArrowRight size={16} /></a>
      </section>
    </div>
  </>
}

export function Archive({ search, ...props }: Saved & {search: () => void}) {
  const q = new URLSearchParams(location.search)
  const active = q.get('topic'), tag = q.get('tag'), onlySaved = q.has('saved')
  const [year, setYear] = useState<string>(() => history.state?.year || '')
  const [asc, setAsc] = useState<boolean>(() => !!history.state?.asc)
  const filter = (year: string, asc: boolean) => {
    history.replaceState({...history.state, year, asc}, '')
    setYear(year)
    setAsc(asc)
  }
  const first = posts.filter(p => (!active || p.topic === active) && (!tag || p.tags.includes(tag)) && (!onlySaved || props.saved.includes(p.id)))
  const results = first.filter(p => !year || p.date.startsWith(year))
  if (asc) results.reverse()
  return <section className="wrap section archive" aria-label="文章归档">
    <div className="overline"><i />ARCHIVE</div>
    <div className="headline">
      <h1>文章归档 <sup>{results.length}</sup></h1>
      <div className="tools">
        <a href="/?view=map"><Orbit size={17} />星图</a>
        <button onClick={search}><Search size={17} />搜索文章</button>
      </div>
    </div>
    <div className="topics">
      <a href={archive} className={!(active || tag || onlySaved) ? 'current' : ''}>全部</a>
      {topics.map(name => <a key={name} className={active === name ? 'current' : ''} href={topicLink(name)}>{name}</a>)}
      <a href={archive + '&saved=1'} className={onlySaved ? 'current' : ''}><Bookmark size={14} />我的收藏</a>
      {tag && <a href={archive} className="current">#{tag} <X size={14} /></a>}
    </div>
    <div className="list-controls">
      <label><CalendarDays size={16} /><select value={year} aria-label="年份" onChange={e => filter(e.target.value, asc)}>
        <option value="">所有年份</option>
        {[...new Set(first.map(p => p.date.slice(0,4)))].map(y => <option value={y} key={y}>{y}</option>)}
      </select></label>
      <button onClick={() => filter(year, !asc)}>{asc ? <ArrowUpWideNarrow size={16} /> : <ArrowDownWideNarrow size={16} />}{asc ? '从早到晚' : '从新到旧'}</button>
    </div>
    {results.map((p, i) => <React.Fragment key={p.id}>
      {p.date.slice(0,4) !== results[i-1]?.date.slice(0,4) && <h2 className="year">{p.date.slice(0,4)}</h2>}
      <Row post={p} {...props} />
    </React.Fragment>)}
    {!results.length && <div className="empty"><p>{onlySaved ? '这里还没有收藏。点击文章旁的书签，就可以把它留在这台设备上。' : '没有匹配的文章。'}</p><a href={archive}>查看全部文章 →</a></div>}
  </section>
}
