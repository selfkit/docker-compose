# Compose Hub 站点

本目录是独立的 Jekyll 站点，界面参考 [V2 原型](../design/README.md)。原始资料按 [三类目录和详情规则](../README.md#原始资料与站点目录设计) 存放在 `_source/`，构建时生成导航、搜索和详情页。

## 本地预览

需要 Ruby 3.3+ 和 Bundler。在仓库根目录执行：

    cd site
    bundle install
    bundle exec jekyll serve

打开 http://127.0.0.1:4000/。模拟项目子路径时使用：

    bundle exec jekyll serve --baseurl /docker-compose

入口为 http://127.0.0.1:4000/docker-compose/。不要从仓库根目录运行 Jekyll。也可以从仓库根目录运行 Node 内置测试：

    node --test tools/site/ai-client.test.cjs

## 增加或更新资料

1. 在 `_source/DockerCompose/`、`_source/Dockerfile/` 或 `_source/KnowledgeBase/` 下按目录分组。Compose 入口需要顶层 `services` 映射。构建文件名为 `Dockerfile`，知识库每份 Markdown 是一篇文章。
2. 组内操作或使用文档命名为 `README.md`。多个 YAML 共用文档时，使用 `## [文件名.yml](文件名.yml)` 分隔启动步骤。问题文档用 `ISSUES.md` 或 `文件名.ISSUES.md`。没有对应内容的栏目自动隐藏。
3. 先检查正文和代码块，移除密码、令牌、真实连接和其他私有信息。只将已审核的资料加入 Git 暂存区。清单按工作区内容计算，请勿混入尚未审核的修改。
4. 在仓库根目录运行以下命令，检查清单差异后将清单与资料一起提交。修改后重新构建，默认的 Jekyll 监听器可能忽略 `_source`。

```sh
cd site
bundle exec ruby -rjekyll -r./_plugins/catalog -e 'puts Dock.manifest(Dock.documents(Pathname("_source").realpath))' > ../tools/site/public.sha256
git diff -- ../tools/site/public.sha256
bundle exec jekyll build
python3 ../tools/site/check-pages-output.py _site
```

清单校验覆盖公开目录下的所有 Git 跟踪文件。未跟踪的本机资料不参与构建，未批准的变动会使构建失败。**清单中的正文可被所有站点访客读取。** 站点不会读取相邻私有工作树。关联面板提供的配置示例来自插件，独立于真实配置。

## 浏览器行为

- 全局搜索支持文件路径、正文、关联路径与报错。使用 ⌘ K 或 Ctrl K 打开搜索。
- 收藏按路径保存在当前浏览器，草稿只保留到刷新为止。配置编辑、对比与下载不会写回仓库。
- AI 工作台由浏览器直连 OpenAI Chat Completions 或 Claude Messages。详见[连接与备份说明](../README.md#ai-助手)。
- GitHub Actions 默认只验收，发布操作见[根目录说明](../README.md#github-pages)。
