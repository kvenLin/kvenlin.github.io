import { readFileSync } from 'node:fs'
import { load, JSON_SCHEMA } from 'js-yaml'
import { Marked } from 'marked'
import sanitize from 'sanitize-html'
import hljs from 'highlight.js/lib/common'
import { imageSize } from 'image-size'
import type { Plugin } from 'vite'
import { slugify, type TocItem } from '../utils/markdown'

const asList = (x: unknown) => Array.isArray(x) ? x.map(String) : x ? [String(x)] : []
const cleanText = (s: string) => sanitize(s, { allowedTags: [], allowedAttributes: {} })
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&').replaceAll('&quot;', '"').trim()

function read(file: string) {
  const raw = readFileSync(file, 'utf8')
  const header = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!header) throw new Error('Missing post header in ' + file)
  // JSON schema keeps dates as strings, including the original timezone.
  const meta = load(header[1], { schema: JSON_SCHEMA }) as Record<string, unknown>
  const title = String(meta.title ?? '').trim()
  const date = String(meta.date ?? '')
  if (!title || !Number.isFinite(Date.parse(date))) throw new Error('Invalid title or date in ' + file)
  let body = raw.slice(header[0].length).trim()
  const h1 = body.match(/^#\s+([^\r\n]+)\r?\n/)
  if (h1 && h1[1].replace(/\s/g, '') === title.replace(/\s/g, '')) body = body.slice(h1[0].length).trim()
  const relative = file.replace(/^.*\/posts\//, '').replace(/\.md$/, '')
  const categories = asList(meta.categories)
  if (!categories.length) categories.push(relative.split('/').slice(0, -1).join('/') || '笔记')
  const slug = relative.replace(/[^a-zA-Z0-9/_\-\u4e00-\u9fa5]/g, '-')
    .replace(/\/+/g, '-').replace(/-+/g, '-').toLowerCase()
  const id = meta.id ? String(meta.id) : slug
  const term = 'post-' + (meta.id && /^\d+$/.test(id) ? 'csdn-' : '') + id
  const count = (body.match(/[\u3400-\u9fff]|[\w-]+/g) || []).length
  return { body, info: { id, term, title, date, categories, tags: asList(meta.tags), minutes: Math.max(1, Math.ceil(count / 360)) } }
}

function compile(body: string) {
  const toc: TocItem[] = []
  const used = new Set<string>()
  const md = new Marked({
    gfm: true,
    renderer: {
      heading({ depth, tokens }) {
        const content = this.parser.parseInline(tokens)
        const text = cleanText(content)
        const base = 'h-' + slugify(text)
        let id = base
        for (let i = 2; used.has(id); i++) id = base + '-' + i
        used.add(id)
        if (depth <= 3 && text) toc.push({ id, level: depth, text })
        const tag = 'h' + Math.min(6, depth + 1)
        return '<' + tag + ' id="' + id + '">' + content + '</' + tag + '>\n'
      },
      code({ lang, text }) {
        const language = lang?.split(/\s/)[0].toLowerCase() || 'text'
        const name = /^[a-z0-9+#-]+$/.test(language) && hljs.getLanguage(language) ? language : 'plaintext'
        const html = hljs.highlight(text, { language: name, ignoreIllegals: true }).value
        return '<div class="snippet"><div class="code-label"><span>' + (name === 'plaintext' ? 'text' : name) +
          '</span><button type="button" class="copy-code" aria-label="复制代码">复制</button></div>' +
          '<pre tabindex="0"><code class="hljs">' + html + '</code></pre></div>\n'
      }
    }
  })
  const html = sanitize(md.parse(body, { async: false }), {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'input', 'details', 'summary', 'button', 'del', 'kbd', 'sup', 'sub', 'mark'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'], img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding', 'tabindex', 'role', 'aria-label'],
      span: ['class'], div: ['class'], code: ['class'], pre: ['tabindex'], button: ['type', 'class', 'aria-label'],
      th: ['align'], td: ['align'], ol: ['start'], input: ['type', 'disabled', 'checked'], details: ['open'],
      ...Object.fromEntries(['h2','h3','h4','h5','h6'].map(h => [h, ['id']]))
    },
    allowedClasses: { span: [/^hljs-/, 'class_', 'function_'], code: ['hljs'], div: ['snippet','code-label'], button: ['copy-code'] },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: (tagName, attribs) => {
        if (/^https?:/.test(attribs.href)) Object.assign(attribs, { target: '_blank', rel: 'noreferrer noopener' })
        return { tagName, attribs }
      },
      input: (tagName, attribs) => ({ tagName, attribs: { ...attribs, type: 'checkbox', disabled: '' } }),
      img: (tagName, attribs) => {
        const src = attribs.src || ''
        if (/^\/img\/[\w/-]+\.\w+$/.test(src)) {
          const { width, height } = imageSize(readFileSync('public' + src))
          if (width && height) Object.assign(attribs, { width: String(width), height: String(height) })
        }
        Object.assign(attribs, { loading: 'lazy', decoding: 'async', tabindex: '0', role: 'button', 'aria-label': '查看大图 ' + (attribs.alt || '') })
        return { tagName, attribs }
      }
    }
  }).replace(/<table>[\s\S]*?<\/table>/g, '<div class="table-scroll" tabindex="0">$&</div>')
  return { html, toc }
}

// Three virtual views of each file. Only the small metadata view is eager.
export function journal(): Plugin {
  return {
    name: 'journal',
    enforce: 'pre',
    load(id) {
      const [file, q] = id.split('?')
      if (!file.endsWith('.md')) return
      const query = new URLSearchParams(q)
      const view = ['meta', 'page', 'words'].find(key => query.has('journal-' + key))
      if (!view) return
      if (view === 'page' && file.endsWith('/src/resume.md')) {
        return 'export default ' + JSON.stringify(compile(readFileSync(file, 'utf8')))
      }
      const { info, body } = read(file)
      const data = view === 'meta' ? info : view === 'page' ? compile(body) :
        body.replace(/!\[[^\]]*\]\(.*?\)/g, '').replace(/\s+/g, ' ').toLowerCase()
      return 'export default ' + JSON.stringify(data)
    }
  }
}
