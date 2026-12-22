import React, { useLayoutEffect } from 'react'
import { ArrowUpRight, Github, Mail, AudioLines, Aperture, Clapperboard, Film } from 'lucide-react'
import { github } from './posts'
import resume from './resume.md?journal-page'
import './reading.css'

const projects = [
  { slug: 'shotweave', name: '镜织 · ShotWeave', icon: Clapperboard, text: '把本地 AIGC 的实验用到短片创作里，组织分镜、角色参考和生成素材。', tag: '本地 AIGC' },
  { slug: 'audio-gather-demo', name: 'AI 同传音频采集', icon: AudioLines, text: '研究如何采集实时音频，让语音识别、翻译和播放在同一条音频链路里工作。', tag: '实时语音' },
  { slug: 'CineScript-Board', name: 'CineScript Board', icon: Film, text: '从剧本写作到分镜设计，在编辑器里管理场景和人物，让角色在镜头之间保持一致。', tag: '分镜创作', demo: 'https://kvenlin.github.io/CineScript-Board/' },
  { slug: 'VlogLens', name: 'VlogLens', icon: Aperture, text: '把随手拍下的视频片段整理成图文日记，也能从中生成适合分享的文案。', tag: '视频理解', demo: 'https://kvenlin.github.io/VlogLens/' }
]
export default function Profile({about}: {about: boolean}) {
  useLayoutEffect(() => { window.scrollTo(0, history.state?.y || 0) }, [])
  return <section className="wrap section profile">
    <div className="overline"><i />{about ? 'ABOUT' : 'PROJECTS'}</div>
    <div className="headline">
      <h1>{about ? '你好，我是 Kven Lin。' : '项目作品'}</h1>
      <a href={github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub <ArrowUpRight size={14} /></a>
    </div>
    {about ? <>
      <img src="/art/tide.webp" className="panorama" alt="月光下穿过浪尖的一艘红帆船" />
      <div className="bio">
        <p>我做 Java 后端和云原生开发，也在研究实时语音识别、翻译和音频流处理。</p>
        <p>最近的重心是<strong>本地 AIGC</strong>。我在自己的工作站上跑视频生成模型，研究怎样让同一个角色在不同镜头里保持一致，再把这些实验用到短片创作工具 <a href={github + '/shotweave'}>镜织</a> 里。</p>
        <p>这个博客从 2018 年开始记录我写代码时遇到的问题。这里有源码阅读笔记、排障过程，也有把新想法做成工具的尝试。</p>
        <a className="contact" href="mailto:clf1256233771@gmail.com"><Mail size={18} />clf1256233771@gmail.com</a>
        <details><summary>查看技术履历</summary><div className="prose" dangerouslySetInnerHTML={{__html: resume.html}} /></details>
      </div>
    </> : <div className="project-grid">{projects.map(p => <article key={p.slug}>
      <p.icon size={34} strokeWidth={1.4} />
      <small>{p.tag}</small>
      <h2><a href={github + '/' + p.slug} target="_blank" rel="noreferrer">{p.name}<ArrowUpRight size={21} /></a></h2>
      <p>{p.text}</p>
      <div><a href={github + '/' + p.slug} target="_blank" rel="noreferrer">查看源码 <Github size={16}/></a>
        {p.demo && <a href={p.demo} target="_blank" rel="noreferrer">在线体验 <ArrowUpRight size={16}/></a>}</div>
    </article>)}</div>}
  </section>
}
