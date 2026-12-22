import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, List, Plus, Minus, Scan } from 'lucide-react'
import { archive, navigate, posts, topics, type Post } from './posts'

const centers = [[420,246], [191,128], [644,130], [387,67], [673,392], [419,450], [150,371]]
const colors = ['#ffad75','#79cbff','#a9e395','#ffe28f','#aba7ff','#71eadb','#ff9398']
const galaxies = topics.map((topic,i) => {
  const [x,y] = centers[i]
  const members = posts.filter(p => p.topic === topic)
  const stars = members.map((post, j) => {
    const r = 42 + 83 * Math.sqrt(j / members.length)
    const a = j * 2.4 + i * .55
    return {post, x: x + Math.cos(a) * r * 1.04, y: y + Math.sin(a) * r * .71}
  })
  const paths = stars.map((star, j) => {
    const dist = (other: typeof centers[0]) => Math.hypot(star.x - other[0], star.y - other[1])
    const near = stars.slice(0,j).map(s => [s.x,s.y]).reduce((a,b) => dist(b) < dist(a) ? b : a, [x,y])
    return 'M' + near.join(' ') + 'L' + star.x + ' ' + star.y
  }).join(' ')
  return { stars, paths, x, y, topic, color: colors[i] }
})
export default function Atlas() {
  const [active, choose] = useState(0)
  const [point, highlight] = useState<Post>()
  const [scale, zoom] = useState(1)
  const map = useRef<HTMLDivElement>(null)
  const group = galaxies[active]
  const selected = point ?? group.stars[0].post
  function select(i: number) { choose(i); highlight(undefined) }
  useLayoutEffect(() => {
    const box = map.current!
    box.scrollTo({left: box.scrollWidth * group.x / 830 - box.clientWidth / 2,
      top: box.scrollHeight * group.y / 550 - box.clientHeight / 2,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [active, scale])
  return <section className="wrap section atlas">
    <div className="overline"><i />CONSTELLATIONS</div>
    <div className="headline">
      <h1>文章星图 <sup>{posts.length}</sup></h1>
      <a href={archive}><List size={16} />列表视图</a>
    </div>
    <div className="universe">
      <div className="space">
        <div ref={map} className="star-scroll">
          <svg viewBox="0 0 830 550" style={{ width: scale * 100 + '%', minWidth: 680 * scale }} aria-label="点亮星星即可预览对应的文章">
            {Array.from({length: 310}, (_,j) => <circle key={j} fill="#d7e6ff" cx={415 + Math.sin(j * 911.8) * 414} cy={(j*98.71) % 550} r={j%7===0?1:.6} opacity={.19 + (j % 5) * .09} />)}
            {galaxies.map(({x,y,topic,color,stars,paths},i) => <g key={topic} color={color} opacity={active === i ? 1 : .73}>
              <path d={paths} stroke={color} opacity={active === i ? .68 : .3} fill="none" />
              {stars.map(({x,y,post}) => <g key={post.id} className="star"
                onPointerEnter={e => {if (e.pointerType === 'mouse') {choose(i);highlight(post)}}}
                onClick={() => { if (point === post) navigate(post.href); else {choose(i);highlight(post)} }}>
                <title>{post.title}</title>
                <circle cx={x} cy={y} r={14} fill="transparent" />
                <circle cx={x} cy={y} r={selected === post ? 8 : 3.4} fill={color} />
                <circle cx={x} cy={y} r="2" fill="white" />
                {selected === post && <circle cx={x} cy={y} r="12" fill="none" stroke={color} />}
              </g>)}
              <g className="star" onClick={() => select(i)}>
                <circle cx={x} cy={y} r="20" fill={color} opacity=".1" />
                <circle cx={x} cy={y} r="7" fill={color} />
                <path fill="white" transform={'translate(' + x + ' ' + y + ')'} d="M0 -15 3 -3 13 0 3 3 0 15 -3 3 -13 0 -3 -3Z" />
                <text x={x} y={y+28} fill="white" stroke="#0a0d18" strokeWidth="5" paintOrder="stroke" textAnchor="middle" fontSize="15" fontWeight="600">{topic}</text>
              </g>
            </g>)}
          </svg>
        </div>
        <div className="zoom">
          <button className="icon" aria-label="缩小星图" disabled={scale <= 1} onClick={() => zoom(scale-.5)}><Minus /></button>
          <button className="icon" aria-label="重置星图" onClick={() => zoom(1)}><Scan /></button>
          <button className="icon" aria-label="放大星图" disabled={scale >= 2.5} onClick={() => zoom(scale+.5)}><Plus /></button>
        </div>
      </div>
      <aside>
        <div className="galaxies">{galaxies.map((g,i) => <button key={g.topic} aria-pressed={active === i} onClick={() => select(i)}><i style={{background:g.color}} />{g.topic}<small>{g.stars.length}</small></button>)}</div>
        <a className="chosen" href={selected.href}><small>{selected.date.slice(0,10)}　·　{selected.minutes} 分钟</small><strong>{selected.title}</strong><span>阅读文章 <ArrowRight size={15} /></span></a>
      </aside>
    </div>
    <div className="related"><h2>{group.topic}</h2>{group.stars.map(s => <a key={s.post.id} href={s.post.href}>{s.post.title}<ArrowRight size={16} /></a>)}</div>
  </section>
}
