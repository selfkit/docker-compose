# 站点工具

此处存放 Compose Hub 的构建与校验工具，不属于站点产物。与现有 Compose 服务脚本独立。

公开清单记录站点允许收录的文件及 SHA-256。参见[一键创建资料与更新指定条目](../../README.md#一键新增资料)和[全量刷新清单](../../site/README.md#全量刷新清单)。

## 验证站点

从仓库根目录运行脚本测试和离线协议测试。脚本测试使用独立临时 Git 仓库。

    python3 tools/site/test_new.py
    node --test tools/site/ai-client.test.cjs

构建后可用本机 Chrome/Chromium 检查桌面和手机交互（仅连接临时回环服务器）。
按构建配置传入相同的 baseurl；非默认浏览器可指定 CHROME_BIN：

    node --experimental-websocket tools/site/browser-smoke.cjs site/_site
    node --experimental-websocket tools/site/browser-smoke.cjs site/_site /docker-compose

两条命令分别对应以根路径和项目子路径构建的产物。

Pages 上传前会运行 `python3 tools/site/check-pages-output.py site/_site`。只允许发布清单中列出的页面、图标、样式、目录数据及脚本。浏览器测试检查交互、手册链接、连接隔离、历史恢复、上下文去重及 Markdown 展示。

## 更新 AI 回复渲染依赖

日常预览和 Pages 构建直接使用仓库中的 `site/assets/js/markdown-vendor.js`，浏览器无需访问 CDN。更新依赖时从仓库根目录运行 `sh tools/site/bundle-markdown.sh`。脚本在临时目录通过 npm 安装 markdown-it 14.3.4、highlight.js 11.11.1 和 esbuild 0.28.2，将 [渲染入口](markdown-bundle.mjs) 打包并附上许可文本。检查生成文件差异后重新构建与验收。
