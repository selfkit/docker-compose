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

**新增服务、镜像或文章只需改 `site/_source/` 和公开清单。** 顶部数量、左侧两种导航、搜索和 AI 引用列表会在构建后更新。分类手册可以按需推荐常用示例。

优先用[一键新增资料](../README.md#一键新增资料)生成模板。下面的手工示例便于了解文件规范。按需要选一种方式，最后做[审核与发布](#审核与发布)。文件名区分大小写。先按[本地预览](#本地预览)装好依赖，再回到仓库根目录。新增脚本需要 Python 3.9 或更高版本和 Git，检查 Compose 配置还需安装 Docker Compose。

### 维护用途信息

在 Compose 或 Dockerfile 所在目录的 `README.md` 第一行开始写 YAML 文件头。脚本会自动生成，手工新增时也可直接复制下方示例。修改用途只需改这里，保留目录和文件名即可沿用原链接。

| 字段 | 示例 | 显示位置 |
| --- | --- | --- |
| `name` | Node-RED | 左侧名称、详情标题 |
| `category` | 自动化与消息 | 左侧分组、标题旁的分类标签 |
| `summary` | 流程自动化 | Compose 左侧第二行。Dockerfile 的第二行保留构建目录，用途可在悬停时查看 |
| `description` | 通过拖拽节点连接设备、API 和消息队列，构建自动化流程。 | 详情页的功能简介 |

四个字段都能搜索。省略名称时使用目录名，缺少分类时归入「其他」。同一分类使用相同写法，输入新的分类名即可增加分组。包含 `: ` 或 `#` 的文字建议用双引号包住。知识库和 `ISSUES.md` 沿用普通 Markdown。

镜像、端口、服务和挂载取自仓库中的配置，点击旁边的 `+数字` 可展开其余值。端口保留变量表达式，实际映射以本地解析结果为准。Dockerfile 显示 `FROM` 引用的外部镜像和 `EXPOSE` 声明的端口。浏览器编辑草稿时隐藏这些原文数据。

### 新建 Compose 服务

以新增 `web-demo` 为例。在 IDE 中新建目录 `site/_source/DockerCompose/web-demo/`，将下面两段分别保存为同目录的两个文件。

**① 主文件 `docker-compose-web-demo.yml`**。支持 `.yml` 和 `.yaml`，顶层 `services` 下按服务名分组。「按用途」下显示为「网络与网关 → Web 示例」，「按目录」下显示为 `web-demo → web-demo.yml`。

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8088:80"
```

**② 操作文档 `README.md`**。二级标题的链接文字和目标都写完整文件名，包含扩展名。

````markdown
---
name: "Web 示例"
category: "网络与网关"
summary: "静态网站"
description: "在本机预览静态页面。"
---

# Web 示例 · 操作指南

在当前目录运行命令。示例仅监听本机 8088 端口。

## [docker-compose-web-demo.yml](docker-compose-web-demo.yml)

```sh
docker compose -f docker-compose-web-demo.yml config --quiet
docker compose -f docker-compose-web-demo.yml up -d
docker compose -f docker-compose-web-demo.yml ps
```

访问 http://127.0.0.1:8088/ 查看默认页面。
````

### 同一服务的多套配置

运行 `python3 tools/site/new.py compose web-demo --variant dev`，会在原目录新增 `docker-compose-web-demo-dev.yml`，已有的 `README.md` 保持原样。侧栏会显示配置数量，详情页自动出现切换按钮。按钮默认显示去掉 `docker-compose-` 前缀和扩展名的文件名。

需要更直观的按钮名称时，把下面这段加在原文件头的结束标记 `---` **之前**。`variants` 与 `name` 同级，键写完整文件名。顺序决定首次从该服务进入时展示的配置，未列出的新文件仍可选择。各配置也能单独写 `description`。

```yaml
variants:
  docker-compose-web-demo.yml:
    name: "默认版"
  docker-compose-web-demo-dev.yml:
    name: "开发版"
    description: "挂载本地源码，方便调试静态页面。"
```

在同一份 `README.md` 正文追加 `## [docker-compose-web-demo-dev.yml](docker-compose-web-demo-dev.yml)` 和对应步骤。共用说明写在第一个二级标题之前。切换文件时，站点会按标题过滤其他入口的操作步骤。可参考 [Redis 单机与集群](./_source/DockerCompose/redis/README.md)。

| 可选内容 | 放在哪里 |
| --- | --- |
| 整组共用的排障说明 | 同目录的 `ISSUES.md` |
| 仅开发版的排障说明 | 同目录的 `docker-compose-web-demo-dev.ISSUES.md`，去掉 YAML 扩展名后再加后缀 |
| 关联文件路径 | 在 YAML 的 `volumes` 中声明相对挂载，如 `./conf:/etc/nginx/conf.d:ro`。需要展示脱敏示例正文时，在[插件](./_plugins/catalog.rb)的 `EXAMPLES` 中单独编写 |

不要把真实的 `.env`、证书、数据库文件或挂载目录一起加入 Git。普通配置 YAML 或只有 `include` 的 YAML 无法生成入口，放入公开清单会导致产物校验失败。

### 新建 Dockerfile

运行 `python3 tools/site/new.py dockerfile hello`，或在 `site/_source/Dockerfile/hello/` 下新建名为 `Dockerfile` 的文件，无扩展名。需要多个版本时，每个版本建一个子目录，分别放入自己的 `Dockerfile`。

```dockerfile
FROM alpine:3.21
CMD ["echo", "Hello Compose Hub"]
```

在同目录的 `README.md` 写明构建上下文、命令和预期输出。组内问题放在同目录 `ISSUES.md`，通用问题由 [Dockerfile/ISSUES.md](./_source/Dockerfile/ISSUES.md) 提供。可参考 [Java 镜像说明](./_source/Dockerfile/jar/README.md)。

```markdown
---
name: "Hello 示例镜像"
category: "基础环境"
summary: "验证镜像构建"
description: "用一个打印文本的最小镜像检查构建和启动流程。"
---

# Hello 示例镜像

在当前目录执行 `docker build -t hello-demo .`，再执行 `docker run --rm hello-demo`，应输出 Hello Compose Hub。
```

### 新建知识库文章

执行 `python3 tools/site/new.py article "编排与网络/配置校验" --title "如何校验 Compose 配置"`，或直接新建 `site/_source/KnowledgeBase/实战手册/编排与网络/配置校验.md`。目录决定层级，首个 Markdown 标题作为文章名，不需要 Jekyll 文件头。若值得从首页推荐，在[手册首页](_source/KnowledgeBase/实战手册/README.md)增加相对链接。

整理旧案例时保留原文件和真实结论。专题内用相对链接引用原文，例如 `[网络与子网规划](../../Docker/Compose/网络与子网规划.md)`，文件名中的空格写为 `%20`。构建后侧栏把手册外的知识库文件归入「原始笔记」。发布检查会验证手册中的站内文件链接。

```markdown
# 如何校验 Compose 配置

在配置文件所在目录运行 `docker compose -f compose.yaml config --quiet`。命令成功时没有输出，不会启动容器。
```

### 审核与发布

**1. 检查文件，按路径暂存。** 以下命令从仓库根目录执行。三组示例只执行自己创建的那一组。`config --quiet` 只检查 Compose 配置。新增问题文档、修改其他手册时也要暂存相应文件。

```sh
# Compose
docker compose -f site/_source/DockerCompose/web-demo/docker-compose-web-demo.yml config --quiet
git add -- site/_source/DockerCompose/web-demo/docker-compose-web-demo.yml site/_source/DockerCompose/web-demo/README.md

# Dockerfile
git add -- site/_source/Dockerfile/hello/Dockerfile site/_source/Dockerfile/hello/README.md

# 知识库
git add -- site/_source/KnowledgeBase/实战手册/编排与网络/配置校验.md
```

```sh
git status --short -- site/_source
git diff --cached -- site/_source
git diff -- site/_source
```

**2. 更新公开清单。** 先核对暂存内容已脱敏，最后一条命令应无输出。插件通过 Git 获取文件名，再读取磁盘正文。未跟踪的文件不会入站，部分暂存会导致清单和提交内容不一致。重命名、修改和删除资料后也要执行此步。只改站点代码或仓库根目录说明时，无需更新清单。

只新增或修改少量文件时用 `python3 tools/site/new.py sync 文件路径1 文件路径2` 更新指定条目。删除、重命名或需要刷新完整清单时，确认所有资料变更都已审核，再执行以下命令。

```sh
(
  cd site &&
  bundle exec ruby -rjekyll -r./_plugins/catalog -e '
    files = Dock.documents(Pathname("_source").realpath)
    File.write("../tools/site/public.sha256", Dock.manifest(files))
  '
)
git diff -- tools/site/public.sha256
```

**3. 构建并验收。** 清单差异应只涉及本次审核的文件。构建和校验都成功后启动预览。若已有预览进程，先停止再启动，避免忽略 `_source` 的变化。

```sh
(cd site && bundle exec jekyll build) &&
python3 tools/site/check-pages-output.py site/_site &&
(cd site && bundle exec jekyll serve)
```

打开 http://127.0.0.1:4000/。以 Web 示例为例，打开 **Docker Compose → 网络与网关 → Web 示例**，核对简介、YAML 和操作文档。切换到「按目录」确认 `web-demo.yml` 已选中。搜索「静态网站」找到新入口，再打开 **引用资料** 检查能否选中。按 Ctrl+C 结束预览。

**4. 提交并发布。** 本例在 `main` 分支执行。先将清单与资料一起暂存，检查所有待提交文件，按实际内容修改提交说明。

```sh
git add -- tools/site/public.sha256
git diff --cached --stat
git diff --cached --check
git commit -m "新增 Web 示例和操作指南"
git push github main
```

推送 GitHub 的 `main` 后，[Compose Hub Pages](https://github.com/selfkit/docker-compose/actions/workflows/pages.yml) 自动验收和部署。等 `deploy` 成功后，在[线上站点](https://docker.tannn.cn/)搜索新文件名复核。

| 遇到的问题 | 检查方法 |
| --- | --- |
| 本地目录没有新文件 | 用 `git ls-files -- site/_source` 检查路径和大小写，确认文件已暂存，重新构建 |
| 提示“公开资料清单已变化” | 核对是否有未暂存修改，检查脱敏结果后重新生成并提交清单 |
| 出现 `Catalog differs from the approved public sources` | 检查 YAML 是否有顶层 `services`、Dockerfile 是否放在正确分类中 |
| 线上仍为旧内容 | 核对 GitHub 的 `main`、工作流对应的提交和 `deploy` 状态。只有手动发布需要勾选 `publish` |

## 扩展站点功能

| 想增加的功能 | 修改位置与验收 |
| --- | --- |
| 一条 AI 快捷提问 | 在 [dock.js](assets/js/dock.js) 的 `suggestions()` 中追加按钮标题和图标，在 `ask(n)` 的相同位置追加提示词。分别打开配置和知识库，确认点击后填入正确问题，未配置时保留输入并提示设置。 |
| 一种新的 AI 接口协议 | 先确认服务商能否直接使用[现有连接](../README.md#新增或切换-ai-连接)。协议不同才需要改代码。在 [dock.js](assets/js/dock.js) 的 `protocols`、`settings()`、`checkBackup()` 添加预设、选项和导入规则，在 [ai-client.js](assets/js/ai-client.js) 处理请求地址、鉴权、消息体、流式与普通回复。用本机测试接口验证连接、追问、停止和备份恢复。 |
| 第四个顶部资料分类 | 现有三类中的子目录会自动出现。新增一级分类需在 [catalog.rb](./_plugins/catalog.rb) 的 `documents` 和 `catalog` 中定义允许的路径和入口规则，在 [dock.js](assets/js/dock.js) 中补充 `kinds`、`categories`、详情与分类手册，并更新[浏览器测试](../tools/site/browser-smoke.cjs)中的分类数量与切换断言。 |

修改代码后按[站点工具说明](../tools/site/README.md#验证站点)运行测试。如果新增了需要发布的脚本或样式文件，还要在[页面模板](./_layouts/default.html)中引用，并在[产物校验](../tools/site/check-pages-output.py)中明确列出文件和新增目录。

## 浏览器行为

- 全局搜索支持用途、文件路径、正文、关联路径与报错。使用 ⌘ K 或 Ctrl K 打开搜索。
- 收藏按路径保存在当前浏览器，编辑器草稿在刷新后重置。作为 AI 引用发送过的草稿可能已随历史保存在本机。配置编辑、对比与下载不会写回仓库。
- AI 工作台由浏览器直连 OpenAI Chat Completions 或 Claude Messages。详见[连接与备份说明](../README.md#ai-助手)。
- GitHub Actions 自动发布和手动检查见[根目录说明](../README.md#github-pages)。
