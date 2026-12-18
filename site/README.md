# Compose Dock 站点

本目录是独立的 Jekyll 站点，界面参考 [V2 原型](../design/README.md)。原始资料按 [三类目录和详情规则](../README.md#原始资料与站点目录设计) 存放在 `_source/`，尚未接入演示页面。

## 本地预览

需要 Ruby 3.3+ 和 Bundler。在仓库根目录执行：

    cd site
    bundle install
    bundle exec jekyll serve

打开 http://127.0.0.1:4000/。模拟项目子路径时使用：

    bundle exec jekyll serve --baseurl /docker-compose

入口为 http://127.0.0.1:4000/docker-compose/。不要从仓库根目录运行 Jekyll。也可以从仓库根目录运行 Node 内置测试：

    node --test tools/site/mock-stream.test.cjs

## 本轮边界

- 只展示手写的演示数据。没有扫描、复制或映射现有仓库数据，暂不显示原文件链接。
- 配置仓库支持搜索、收藏、编辑、原文对比、复制与下载。草稿只保留在当前页面会话；下载文件标为演示，不应直接部署。
- AI 工作台、双协议请求、引用确认和流式响应均在浏览器本地模拟，不会发送请求。API 设置使用模拟 Key，Key 不写入站点或浏览器持久存储。若主动选择包含 Key 的导出，下载文件是明文。
- GitHub Actions 只发布演示产物，默认只验收；操作见[根目录说明](../README.md#github-pages)。
