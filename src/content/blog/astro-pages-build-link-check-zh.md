---
lang: zh
title: "发布 Astro 站点前检查产物、路由和搜索索引"
desc: "用本站的双语静态路由和 Pagefind 为例，验证实际部署的 dist 里有需要的页面。"
category: "网站维护"
tech: ["Astro", "GitHub Actions", "Pagefind"]
archiveDate: 2026-03-08
---

开发服务器能打开一个路由，并不能证明 GitHub Pages 的上传产物里有同样的 HTML。双语站有根路径、语言别名、笔记详情和搜索索引，适合直接检查静态构建的目录，再以生产配置预览。

## 在生成搜索索引之后检查产物

本站的构建命令依次运行 Astro 检查、Astro 构建和 Pagefind 索引。下面这几条是发布前可以运行的最小检查，确认根路由、笔记入口和索引入口存在。

```sh
npm ci
npm run build
test -s dist/index.html
test -s dist/zh/blog/index.html
test -s dist/pagefind/pagefind-entry.json
```

实际部署要上传同一份 dist。若构建与部署是两个作业，应在发布作业消费构建产生的产物。站点使用用户名根域时，资源从 / 开始；项目页部署到仓库子路径时，则要同时验证 BASE_URL、图片路径和搜索请求的路径。

## 预览后按访问顺序点击

先打开根网址，确认有正文且不跳到语言前缀。切英文再切回来，打开一个详情页并检查浏览器返回。随后搜索一篇当前发布的文章，查看结果能否点到正确语言的正文。直接请求草稿路径也有帮助，可确认它确实不在产物里。

## 部署完成再核对域名

工作流成功意味着构建、上传和部署作业完成。继续向正式域名请求主页和一个更新页，验证新标题及搜索资源能访问。若短时间仍显示旧内容，先对照部署提交和实际在线响应，再区分浏览器缓存、CDN 缓存和部署未生效。

[Astro deploy to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/)
