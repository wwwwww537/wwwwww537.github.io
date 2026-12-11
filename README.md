# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## 个人主页和工程笔记

- 首页读取 `src/data/profile.ts` 中的中英文姓名和职业信息。将用于公开主页的照片添加到 `src/assets/profile.webp`，也支持同名 JPG、PNG 或 AVIF。Astro 会按显示尺寸生成 WebP，缺少照片时使用站点头像。
- 新笔记放到 `src/content/blog/`。中英文文件使用相同文件名前缀，并分别以 `-zh.md` 和 `-en.md` 结尾。通过前置元数据的 `tech` 数组添加技术标签。 `pubDate` 用于已确认的日期，项目回顾使用 `retrospective`（`YYYY` 或 `YYYY-MM`）标注约略时间。带 `draft: true` 的文章留在源码中，不生成页面或搜索索引。
- `src/data/schedule.json` 中的条目显示在中英文更新日志。首页自动显示最近三条。
