import React, { memo, useDeferredValue, useEffect, useRef, useState } from 'react'
import { Download, Save, X } from 'lucide-react'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import { slugify } from '../utils/markdown'
import { posts } from './posts'
import './reading.css'
import './editor.css'

const pad = (i: number) => String(i).padStart(2, '0')
const now = () => {
  const d = new Date()
  return d.getFullYear() + '-' + pad(d.getMonth()+1) + '-' + pad(d.getDate()) + 'T' +
    pad(d.getHours()) + ':' + pad(d.getMinutes())
}
const empty = () => ({ title:'', slug:'', date:now(), summary:'', tags:'', category:'', body:'' })
const categories = Array.from(new Set(posts.flatMap(p => p.categories)))
const knownTags = Array.from(new Set(posts.flatMap(p => p.tags)))
const split = (s: string) => Array.from(new Set(s.split(/[,，]/).map(v => v.trim()).filter(Boolean)))
const Preview = memo(({content}: {content:string}) =>
  <Markdown remarkPlugins={[gfm]} components={{
    a: ({href,children}) => <a href={href} target="_blank" rel="noreferrer">{children}</a>,
    img: ({src,alt}) => <img loading="lazy" src={src} alt={alt} referrerPolicy="no-referrer" />
  }}>{content}</Markdown>)

// Keep unfinished work in memory when the dialog closes. Only an explicit export writes a file.
let draft = empty()
export default function Composer({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [doc, setDoc] = useState(draft)
  const [notice, setNotice] = useState('')
  const [preview, setPreview] = useState(false)
  const body = useDeferredValue(doc.body)
  const slug = slugify(doc.slug || doc.title || 'untitled')
  const tags = split(doc.tags)
  const lastTag = doc.tags.split(/[,，]/).at(-1)?.trim().toLowerCase()
  const suggested = knownTags.filter(t => lastTag && t.toLowerCase().startsWith(lastTag) && !tags.includes(t)).slice(0,4)
  function update(key: keyof typeof doc, value: string) {
    draft = {...doc, [key]: value}
    setDoc(draft)
    setNotice('')
  }
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  function download(done: boolean) {
    const date = new Date(doc.date)
    if (!doc.title.trim() || !Number.isFinite(date.getTime())) { setNotice('请填写文章标题和日期'); return }
    const zone = -date.getTimezoneOffset()
    const offset = (zone >= 0 ? '+' : '-') + pad(Math.floor(Math.abs(zone) / 60)) + ':' + pad(Math.abs(zone) % 60)
    const lines = [
      '---', 'title: ' + JSON.stringify(doc.title.trim()), 'date: ' + doc.date.slice(0,16) + ':00' + offset,
      'categories: ' + JSON.stringify([doc.category.trim() || '开发笔记']),
      'tags: ' + JSON.stringify(tags.length ? tags : ['draft']),
      ...(doc.summary ? ['summary: ' + JSON.stringify(doc.summary)] : []), '---', '',
      ...(doc.body.trim().split('\n')[0] === '# ' + doc.title.trim() ? [] : ['# ' + doc.title.trim(), '']),
      doc.body.trim(), ''
    ]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }))
    a.download = slug + '.md'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setNotice('已导出 ' + a.download)
    if (done) close()
  }
  return <dialog className="composer" ref={ref} aria-label="写文章" onCancel={close}
    onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); download(false) } }}>
    <header><img src="/mark.svg" width="32" alt="" /><b>写文章</b>
      <small role="status">{notice || '草稿仅在当前页面保留，刷新前请下载'}</small>
      <button onClick={() => download(true)} title="下载 Markdown 并关闭"><Save size={16} />保存草稿</button>
      <button className="export" onClick={() => download(false)}><Download size={16} />导出 Markdown</button>
      <button className="icon" aria-label="关闭编辑器" onClick={close}><X /></button>
    </header>
    <div className="writing">
      <div className="fields">
        <input className="doc-title" placeholder="文章标题" aria-label="文章标题" value={doc.title} onChange={e => update('title',e.target.value)} />
        <label>文件名<input placeholder={slug} value={doc.slug} onChange={e => update('slug',e.target.value)} /></label>
        <label>发布日期<input type="datetime-local" value={doc.date} onChange={e => update('date',e.target.value)} /></label>
        <label>分类<input placeholder="Java/Spring" list="known-categories" value={doc.category} onChange={e => update('category',e.target.value)} /></label>
        <datalist id="known-categories">{categories.map(c => <option key={c}>{c}</option>)}</datalist>
        <label>标签<input placeholder="用逗号分隔" value={doc.tags} onChange={e => update('tags',e.target.value)} /></label>
        <label className="summary-input">摘要<input placeholder="一两句话介绍这篇文章" value={doc.summary} onChange={e=>update('summary',e.target.value)} /></label>
        <div className="suggest">{suggested.map(t => <button key={t} onClick={() => update('tags',doc.tags.replace(/[^,，]*$/,t+', '))}>{t}</button>)}</div>
      </div>
      <button className="swap" onClick={() => setPreview(!preview)}>{preview ? '继续编辑' : '切换预览'}</button>
      <div className={'panes' + (preview ? ' preview' : '')}>
        <section><h2>Markdown</h2>
          <textarea aria-label="正文" value={doc.body} onChange={e => update('body',e.target.value)} spellCheck="false" placeholder="从这里开始写作…" />
        </section>
        <section><h2>阅读预览</h2>
          <div className="prose"><h1>{doc.title || '未命名文章'}</h1><Preview content={body} /></div>
        </section>
      </div>
    </div>
  </dialog>
}
