import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Shuffle, Volume2, VolumeX, Pause, Play } from 'lucide-react'
import { archive, navigate, randomPost } from './posts'

const scenes = [
  { id: 'dusk', name: '落日', color: '#ff642e' },
  { id: 'tide', name: '潮汐', color: '#5beece' },
  { id: 'stars', name: '星夜', color: '#ada6ff' }
]
const srcset = (s: string) => '/art/' + s + '-sm.webp 1200w, /art/' + s + '.webp 2080w'

function Drift({ scene }: { scene: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = canvas.current!
    const ctx = c.getContext('2d')
    if (!ctx) return
    const area = c.parentElement!
    const mouse = { x: -400, y: -400 }
    let width = 1, height = 1, frame = 0, visible = false, last = 0
    const points = Array.from({ length: Math.min(100, Math.round(innerWidth / 13)) }, () => ({
      x: Math.random(), y: Math.random(), dx: 0, dy: 0, seed: Math.random() * 6.28, size: Math.random() ** 2 * 1.8 + .5
    }))
    const resize = new ResizeObserver(() => {
      width = c.width = Math.min(area.clientWidth, 1800)
      height = c.height = Math.round(area.clientHeight * width / area.clientWidth)
    })
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect()
      mouse.x = (e.clientX - b.left) * width / b.width
      mouse.y = (e.clientY - b.top) * height / b.height
    }
    const exit = () => { mouse.x = -400 }
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw)
      if (time - last < 32) return
      const dt = Math.min(65, time - last) * .001
      last = time
      ctx.clearRect(0, 0, width, height)
      for (const p of points) {
        const distX = p.x * width - mouse.x, distY = p.y * height - mouse.y
        const force = Math.max(0, 1 - Math.hypot(distX, distY) / 160)
        const t = time * .00068 + p.seed * 11
        p.dx = p.dx * .92 + force * (distX + distY * .5) * .47
        p.dy = p.dy * .92 + force * (distY - distX * .5) * .47
        p.x = (p.x + dt * (p.dx - (scene === 2 ? 1 : 10) * p.size + Math.cos(t) * 7) / width + 1) % 1
        p.y = (p.y + dt * (p.dy - (scene === 2 ? 2 : 9) * p.size + Math.sin(t * .7) * 6) / height + 1) % 1
        const x = width * p.x, y = height * p.y
        const fade = Math.min(1, p.y * 6, (1 - p.y) * 6) * (.56 + .4 * Math.sin(t * 1.4))
        ctx.globalAlpha = fade * .18
        ctx.fillStyle = scenes[scene].color
        ctx.beginPath()
        ctx.arc(x, y, p.size * 2.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = fade
        ctx.fillStyle = p.seed > 3 ? '#fff2ca' : scenes[scene].color
        ctx.beginPath()
        ctx.ellipse(x, y, p.size, p.size * .52, t, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden) frame = requestAnimationFrame(draw)
    }
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
    view.observe(c)
    resize.observe(area)
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', exit)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      view.disconnect()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', exit)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [scene])
  return <canvas ref={canvas} className="dust" aria-hidden="true" />
}

// A low wind bed and gently decaying pentatonic tones, synthesized only on request.
function useSound(enabled: boolean, scene: number) {
  useEffect(() => {
    if (!enabled || !window.AudioContext) return
    const audio = new AudioContext()
    const out = audio.createGain()
    out.gain.value = 0
    out.gain.linearRampToValueAtTime(.28, audio.currentTime + 1.5)
    out.connect(audio.destination)
    const wind = audio.createBufferSource()
    const sample = audio.createBuffer(1, audio.sampleRate * 6, audio.sampleRate)
    const data = sample.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * .45
    const filter = audio.createBiquadFilter()
    filter.frequency.value = [320, 680, 170][scene]
    wind.buffer = sample
    wind.loop = true
    wind.connect(filter).connect(out)
    wind.start()
    const notes = [0, 7, 12, 16, 19, 16, 9, 7, 2, 9, 14, 19, 16, 12, 7, 4]
    let i = 0
    function tone() {
      const at = audio.currentTime, env = audio.createGain(), osc = audio.createOscillator()
      osc.frequency.value = [146.83, 164.81, 196][scene] * 2 ** (notes[i++ % notes.length] / 12)
      env.gain.setValueAtTime(.0001, at)
      env.gain.exponentialRampToValueAtTime(.14, at + .24)
      env.gain.exponentialRampToValueAtTime(.0001, at + 6)
      osc.connect(env).connect(out)
      osc.start(at)
      osc.stop(at + 6)
    }
    tone()
    const timer = setInterval(tone, [2200, 1650, 2750][scene])
    return () => { clearInterval(timer); void audio.close() }
  }, [enabled, scene])
}

export default function Scenery() {
  const [which, setWhich] = useState(0)
  const [painted, setPainted] = useState([0])
  const [sound, setSound] = useState(false)
  const [playing, setPlaying] = useState(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const requested = useRef(0)
  const [error, setError] = useState(false)
  const scene = scenes[which]
  useSound(sound, which)
  async function change(step: number) {
    const i = (requested.current + step + scenes.length) % scenes.length
    requested.current = i
    setError(false)
    const next = new Image()
    next.sizes = '100vw'
    next.srcset = srcset(scenes[i].id)
    next.src = '/art/' + scenes[i].id + '.webp'
    try { await next.decode() } catch {
      if (requested.current === i) { requested.current = which; setError(true) }
      return
    }
    if (requested.current !== i) return
    setPainted(prev => prev.includes(i) ? prev : [...prev, i])
    setWhich(i)
  }
  return <section className={'hero ' + scene.id} aria-label="代码山海">
    {painted.map(n => <img key={n} className={'landscape ' + (n === which ? 'shown' : '')}
      fetchPriority={n === 0 ? 'high' : 'auto'} alt="" srcSet={srcset(scenes[n].id)}
      sizes="100vw" src={'/art/' + scenes[n].id + '.webp'} />)}
    <div className="shadows" />
    {playing && <Drift scene={which} />}
    <div className="wrap hero-layout">
      <div className="hero-main">
        <div className="overline"><i />KVEN LIN’S JOURNAL</div>
        <h1><span className="sr-only">代码山海</span><img className="title-art" src="/art/script.svg" width="410" height="120" alt="" /><span className="seal" aria-hidden="true"><img src="/art/seal.svg" alt="" /></span></h1>
        <p>记录 Java 后端、云原生与本地 AIGC 的探索。</p>
        <div className="hero-actions">
          <a className="primary" href={archive}>浏览文章 <ArrowRight size={18} /></a>
          <button className="secondary" onClick={() => navigate(randomPost().href)}><Shuffle size={16} />随机一篇</button>
        </div>
      </div>
      <div className="scene-controls">
        <button className="mute" aria-label={sound ? '关闭环境音' : '开启环境音'} aria-pressed={sound} title={sound ? '关闭环境音' : '开启环境音'} onClick={() => setSound(!sound)}>{sound ? <Volume2 /> : <VolumeX />}</button>
        <button aria-label={playing ? '暂停光尘' : '开启光尘'} title={playing ? '暂停光尘' : '开启光尘'} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={15} /> : <Play size={15} />}</button>
        <span className="scene-number" aria-live="polite">{error ? '加载失败' : '0' + (which + 1) + '　' + scene.name}</span>
        <div className="scene-line"><i style={{ transform: 'translateX(' + which * 100 + '%)' }} /></div>
        <button className="cycle" aria-label="上一幅" onClick={() => change(-1)}><ChevronLeft /></button>
        <button className="cycle" aria-label="下一幅" onClick={() => change(1)}><ChevronRight /></button>
      </div>
    </div>
  </section>
}
