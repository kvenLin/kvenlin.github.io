# 代码山海 · Kven Lin

我的[技术博客](https://kvenlin.github.io/)，记录 Java 后端、云原生、实时音视频与本地 AIGC 的开发实践。

[文章归档](https://kvenlin.github.io/?view=archive) · [文章星图](https://kvenlin.github.io/?view=map) · [项目](https://kvenlin.github.io/?view=projects)

## 阅读

- 按 `Ctrl / ⌘ + K` 或 `/` 打开全文搜索，使用方向键选择结果，回车打开。
- 书签、字号、代码换行和主题保存在浏览器本地。深浅主题也可用 `Ctrl / ⌘ + Shift + U` 切换。
- 文章图片可以放大，用方向键翻页，按 `Esc` 返回。评论由 Giscus 提供，展开评论区后才加载。
- 首页的三幅风景可以手动切换。环境音默认关闭。系统开启减少动态效果时，光尘默认暂停。

## 本地开发

使用 Node.js 20 或更新版本。Windows PowerShell 下可以把 `npm` 写成 `npm.cmd`。

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

## 写作

可以在网页中按 `Ctrl / ⌘ + ,` 打开 Markdown 编辑器，填写标题和分类，预览后按 `Ctrl / ⌘ + S` 下载。未下载的草稿仅保留在当前页面中。把文件放到仓库的 `posts/` 目录下，再提交发布。也可以从命令行新建文章。

```sh
npm run new -- "文章标题" --categories "Java/Spring"
```

文章使用 YAML 元数据。设置唯一且稳定的 `id`，可以在调整目录和文件名时保留文章链接。未设置时按相对路径生成。日期可使用带时区的时间或 `YYYY-MM-DD`。

```md
---
id: spring-startup-notes
title: "Spring Boot 启动笔记"
date: 2025-12-05T10:00:00+08:00
categories: [Java/Spring]
tags: [Spring Boot, Java]
---

## 正文
```

`posts/` 里的 Markdown 文件均会公开。标签 `draft` 只会让文章从首页的最近更新和随机阅读中隐藏。图片放在 `public/img/`，正文中使用 `/img/文件名.png`。已有的 `npm run sync-img` 会移动文章目录里的图片并更新引用，运行后请复查改动。

## 维护

- `scripts/journal.ts` 在构建时解析元数据、清洗 HTML、执行代码高亮、生成目录并写入本地图片尺寸。
- `src/posts.ts` 管理主题归类和文章路由。首页仅读取元数据，正文分篇加载，全文索引在首次搜索时读取。
- `src/Scenery.tsx` 管理场景、Canvas 光尘与 Web Audio 环境音。`src/Collection.tsx` 中的 `highlights` 决定首页精选文章。
- `src/Atlas.tsx` 按主题绘制星图，每个小星点对应一篇文章。
- `src/Profile.tsx` 管理项目和个人简介。技术履历来自 `src/resume.md`。
- `main` 分支推送后，GitHub Actions 构建并发布 `dist/` 到 GitHub Pages。

首页场景和文章封面为这个站点生成。英文字体使用 Geist，标题与印章的字形来自马善政毛笔楷书（Ma Shan Zheng）。许可文件位于 `public/art/`。
