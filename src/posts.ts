import type { TocItem } from '../utils/markdown'
export type Info = { id: string; term: string; title: string; date: string; categories: string[]; tags: string[]; minutes: number }
export type Body = { html: string; toc: TocItem[] }
export type Post = Info & { key: string; topic: string; href: string; load: () => Promise<Body> }
const meta = import.meta.glob<Info>('/posts/**/*.md', { query: '?journal-meta', import: 'default', eager: true })
const pages = import.meta.glob<Body>('/posts/**/*.md', { query: '?journal-page', import: 'default' })
export const github = 'https://github.com/kvenLin'
export const topics = ['AI 应用', 'Java', 'Spring', '网络协议', '云与运维', '数据与中间件', '开发手记']
const category: Record<string, number> = {
  AI: 0, Java: 1, 后端: 1, Spring: 2, 'Java/Spring': 2, 网络协议: 3, 运维: 4, 数据库: 5, 中间件: 5
}

export const posts: Post[] = Object.entries(meta).map(([key, info]) => {
  const group = info.categories[0]
  let pending: Promise<Body> | undefined
  return { ...info, key, topic: topics[category[group] ?? category[group.split('/')[0]] ?? 6],
    href: '/?post=' + encodeURIComponent(info.id), load: () => pending ??= pages[key]() }
}).sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
export const byId = new Map(posts.map(p => [p.id, p]))
export const archive = '/?view=archive'
export const topicLink = (name: string) => archive + '&topic=' + encodeURIComponent(name)
export const day = (p: Post) => p.date.slice(0, 10).replaceAll('-', '.')
export const publication = (p: Post) => p.date.slice(0,19).replace('T', ' ')
export const randomPost = () => {
  const pool = posts.filter(p => !p.tags.includes('draft') && p.href !== location.pathname + location.search)
  return pool[Math.floor(Math.random() * pool.length)]
}
export function loadSetting(key: string, fallback = '') {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}
export function saveSetting(key: string, value: string) {
  try { localStorage.setItem(key, value) } catch { /* storage may be unavailable */ }
}
export function navigate(to: string) {
  if (to === location.pathname + location.search) { window.scrollTo(0, 0); return }
  history.replaceState({ ...history.state, y: scrollY }, '')
  history.pushState({ y: 0, from: location.pathname + location.search }, '', to)
  window.dispatchEvent(new Event('journal:navigate'))
}
export function top() {
  window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}
