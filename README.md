# 克朗棋支持站

本地副本以独立仓库 the-eric-kwok/carrom-support 的 72b85b24 为基线。只有 site 目录的内容用于静态托管，保留 .nojekyll。图片来自游戏的 src/art.ts 和 src/ui.ts。站点运行时不需要游戏代码、第三方字体或统计服务。

## 维护与预览

在 Carrom 目录执行以下命令。build.mjs 读取 content 中的 8 份语言文案，生成两版的支持页、隐私页、兼容入口和站点地图。文案中的段落沿用可信 HTML。样式、菜单脚本和资源直接维护在 site 中。

```sh
node carrom-support/build.mjs
node carrom-support/check.mjs
node carrom-support/preview.mjs
```

打开 http://127.0.0.1:4278/paid/zh/support.html 。另开终端运行 `node carrom-support/browser.mjs`，使用游戏工程的 Playwright 和本机 Chrome 检查版面及交互。

## 链接和内容

- 正式路径为 /paid/语言/页面.html 和 /free/语言/页面.html，页面名为 support 或 privacy。语言目录沿用游戏标识，zh 的网页语言标签为 zh-Hans。
- 保留原 /语言/页面.html，原地址直接渲染付费版，canonical 指向 /paid/。根首页默认进入英文免费版，网站地图和版本切换都将免费版排在首位。每种语言的 /语言/sitemap.html 列出两版全部入口。sitemap.xml 只列正式页。
- 付费版保留已有政策，免费版基于原英文政策翻译，补充原站的访问说明。两版分别沿用原生效日期。新译文上线前需复核，特别是新增长篇隐私译文。免费版说明针对 iOS 和 Android 主应用。永久解锁后仍适用免费版政策。
- 站点地图中的域名与项目路径与原站一致。当前只做本地预览，未改动线上站点。
