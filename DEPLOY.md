# 部署指南（GitHub Pages）

本站是纯静态站点（HTML/CSS/JS），`index.html` 在根目录，可直接部署到 GitHub Pages（免费）。

## 1. 已在本地建好 Git 仓库
本目录已执行 `git init` 并完成首次提交（分支 `main`）。

## 2. 在 GitHub 建仓库
1. 打开 https://github.com/new
2. Repository name 随便取，例如 `portfolio`
3. **Public**（Pages 免费版需要公开仓库）
4. **不要**勾选 Add README / .gitignore（本地已有）
5. 创建后复制仓库地址，形如：
   `https://github.com/你的用户名/portfolio.git`

## 3. 关联远程并推送
在本目录（`portfolio\site`）打开终端，执行：

```bash
git remote add origin https://github.com/你的用户名/portfolio.git
git branch -M main
git push -u origin main
```

> 第一次推送会弹窗登录 GitHub（用浏览器授权即可）。

## 4. 开启 GitHub Pages
仓库页 → **Settings** → 左侧 **Pages**：
- **Source** 选 `Deploy from a branch`
- **Branch** 选 `main`，目录选 `/ (root)`
- 点 **Save**

等 1-2 分钟，访问：
`https://你的用户名.github.io/portfolio/`

## 5. 更新网站
以后改完内容，在 `site` 目录执行：

```bash
git add -A
git commit -m "update"
git push
```

Pages 会自动重新发布。

---

## 附：说明
- 站点体积约 112 MB（主要是视频），在 GitHub 普通限制内，无需 LFS。
- 视频为网页压缩版（1280 宽）；如需更小可再压。
- 自定义域名、HTTPS 可在 Settings → Pages 里配置。
- 若不想用 GitHub，也可把 `site` 文件夹直接拖到 Netlify / Vercel（同样免费）。
