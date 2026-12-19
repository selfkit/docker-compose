# Compose Hub · Docker 速查台

[在线站点](https://docker.tannn.cn/) · [故障速查](site/_source/KnowledgeBase/实战手册/故障速查.md) · [项目运行、开发与调试](site/README.md) · [AI 助手使用指南](docs/ai-assistant.md)

## 一键新增资料

> **在仓库根目录选一条命令生成模板。** 需要 Git 和 Python 3.9+，无需安装 Python 依赖。
>
> - [写一套 Compose 配置](#新建-compose-服务)　`python3 tools/site/new.py compose web-demo`
> - [给已有服务加一套配置](#同一服务的多套配置)　`python3 tools/site/new.py compose web-demo --variant dev`
> - [写一个 Dockerfile](#新建-dockerfile)　`python3 tools/site/new.py dockerfile hello`
> - [写一篇知识库文章](#新建知识库文章)　`python3 tools/site/new.py article "编排与网络/配置校验" --title "如何校验 Compose 配置"`
>
> 脚本会生成示例文件，登记新路径并更新[公开清单](tools/site/public.sha256)。它会保留已有文件，提交和推送由你完成。
>
> **生成模板 → 填写实际内容 → [更新清单并本地预览](#本地预览) → [发布到 GitHub Pages](#github-pages)**

## 选对资料类型

所有公开资料都放在 [site/_source/](site/_source/)。手工创建时也遵循下表的目录和命名规则。

| 想让读者解决什么问题 | 示例目录或文件 | 需要填写的内容 |
| --- | --- | --- |
| [启动和使用一个服务](#新建-compose-服务) | `DockerCompose/web-demo/` | `.yml` 或 `.yaml` 写服务配置，`README.md` 写前置条件、启动和验证方法 |
| [把应用构建成镜像](#新建-dockerfile) | `Dockerfile/hello/` | `Dockerfile` 写构建步骤，`README.md` 写构建上下文、运行和验收方法 |
| [完成一个任务或排查一类故障](#新建知识库文章) | `KnowledgeBase/实战手册/编排与网络/配置校验.md` | 一篇独立的 Markdown，写场景、操作、判断依据和复测结果 |
| 某份配置遇到了特定报错 | 与配置同目录的 [ISSUES.md](#记录配置相关的报错) | 保留现场报错、排查过程和实际结论，在对应配置下查看 |

公开示例中用 `REPLACE_ME` 标记待替换的参数。需要 SQL、证书、环境文件或私有配置时，在文档里说明读者要准备什么、放在哪里。不要提交真实凭据、私有文件或运行数据。

## 维护用途信息

Compose 和 Dockerfile 共用这四个字段。脚本会依次询问，写入同目录 `README.md` 顶部两个 `---` 之间。手工创建时从文件第一行写起，完整格式见下面两份示例。

| 字段 | 怎么填 | 显示位置 |
| --- | --- | --- |
| `name` | 读者熟悉的名称，如 `Node-RED` | 侧栏和详情标题，留空时使用目录名 |
| `category` | 选已有分类编号或输入名称，如 `自动化与消息` | 侧栏分组和标题旁的标签，留空归入「其他」 |
| `summary` | 几个字概括用途，如 `流程自动化` | Compose 侧栏第二行。Dockerfile 第二行显示构建目录，悬停可看用途 |
| `description` | 一句话写清能做什么，如「拖拽节点连接设备和 API，温度超限时发送告警。」 | 详情页简介 |

四个字段都能搜索。新增分类直接填写新名称，调整分类只改 `category`，原路径、链接和收藏都能保留。镜像、端口、服务数和挂载等信息由站点读取配置生成。

需要跳过交互时，可用下方命令替代第一条创建命令。`--no-input` 或非交互环境下，未提供的字段使用默认值。

```sh
python3 tools/site/new.py compose web-demo --title "Web 示例" --category "网络与网关" \
  --summary "静态网站" --description "在本机预览静态页面。" --no-input
```

## 新建 Compose 服务

示例目录为 `site/_source/DockerCompose/web-demo/`。把 `web-demo` 换成服务名，脚本会生成 `docker-compose-服务名.yml` 和 `README.md`。模板默认使用 Nginx，写其他服务时要一起替换配置和操作步骤。可参考 [Node-RED](site/_source/DockerCompose/node-red/README.md) 和 [Compose 操作手册](site/_source/DockerCompose/README.md)。

**`docker-compose-web-demo.yml`** 需要顶层 `services` 映射。在这里定义镜像、端口、环境变量、挂载和网络。只有 `include` 的 YAML 无法单独生成站点入口。

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8088:80"
```

**`README.md`** 先写共用的准备工作，再用二级标题链接到实际 YAML。链接文字和目标都要写完整文件名，包含扩展名。每套配置写清在哪执行、如何启动、看到什么算成功。

````markdown
---
name: "Web 示例"
category: "网络与网关"
summary: "静态网站"
description: "在本机预览静态页面。"
---

# Web 示例 · 操作指南

在当前目录执行。先确认本机 8088 端口空闲。

## [docker-compose-web-demo.yml](docker-compose-web-demo.yml)

```sh
docker compose -f docker-compose-web-demo.yml config --quiet
docker compose -f docker-compose-web-demo.yml up -d
docker compose -f docker-compose-web-demo.yml ps
```

确认 web 服务正在运行，访问 http://127.0.0.1:8088/ 应看到 Nginx 默认页。
````

需要展示关联路径时，在 `volumes` 声明相对挂载，例如 `./conf:/etc/nginx/conf.d:ro`。文档里说明目录结构和初始化方式。站点会列出关联路径，挂载文件的正文需另行提供[脱敏示例](site/README.md#扩展站点功能)。

### 同一服务的多套配置

给 `web-demo` 增加 `--variant dev` 后，脚本只新增 `docker-compose-web-demo-dev.yml`。先写好开发版的配置，再编辑原来的 `README.md`。

1. 在正文追加 `## [docker-compose-web-demo-dev.yml](docker-compose-web-demo-dev.yml)`，下面写开发版专用步骤。共用说明放在第一个二级标题之前。
2. 需要自定义切换按钮时，把下面的 `variants` 加在文件头的结束标记 `---` **之前**，与 `name` 同级。键是完整文件名，顺序决定首次从侧栏进入时默认打开哪一份。

```yaml
variants:
  docker-compose-web-demo.yml:
    name: "默认版"
  docker-compose-web-demo-dev.yml:
    name: "开发版"
    description: "挂载本地页面目录，方便调试静态文件。"
```

未写 `variants` 的文件也能切换，按钮默认使用去掉 `docker-compose-` 前缀和扩展名的文件名。完整示例见 [Redis 单机与集群](site/_source/DockerCompose/redis/README.md)。

## 新建 Dockerfile

在 `site/_source/Dockerfile/hello/` 放入以下两份文件。每个构建目录使用一个无扩展名的 `Dockerfile`。多个版本可以分子目录存放，分别写清各自的构建上下文。

**`Dockerfile`** 写基础镜像、依赖安装、文件复制和启动命令。下面的最小示例只打印一行文字。

```dockerfile
FROM alpine:3.21
CMD ["echo", "Hello Compose Hub"]
```

**`README.md`** 说明执行目录、`COPY` 或 `ADD` 需要的文件、构建参数、运行时挂载和验证方法。实际项目可参考 [Java 运行镜像](site/_source/Dockerfile/jar/README.md) 和 [Dockerfile 构建手册](site/_source/Dockerfile/README.md)。

````markdown
---
name: "Hello 示例镜像"
category: "基础环境"
summary: "验证镜像构建"
description: "用一个打印文本的最小镜像检查构建和启动流程。"
---

# Hello 示例镜像

## 准备构建上下文

在 Dockerfile 所在目录执行。这个示例无需额外文件。

## 构建与运行

```sh
docker build -t hello-demo .
docker run --rm hello-demo
```

## 验证结果

终端应输出 `Hello Compose Hub`，随后容器正常退出。
````

## 新建知识库文章

在 `site/_source/KnowledgeBase/实战手册/` 下按主题建目录，每篇文章用一个 `.md` 文件。目录决定侧栏层级，第一个 Markdown 标题作为文章名。知识库文章无需 YAML 文件头。

下面是 `编排与网络/配置校验.md` 的完整示例。

````markdown
# 如何校验 Compose 配置

## 适用场景

准备启动服务，想先检查 compose.yaml 能否解析。

## 操作步骤

进入 compose.yaml 所在目录，使用与启动时相同的环境变量，执行以下命令。

```sh
docker compose -f compose.yaml config --quiet
```

## 验证结果

退出码为 0 表示校验通过。命令不会启动容器，服务是否可用仍需启动后验证。
如果提示缺少变量，先检查变量来源，补齐后再执行同一条命令。

参考 [命令与环境变量](../../Docker/Compose/命令与环境变量.md)。
````

文内用相对链接引用原文，路径中的空格写成 `%20`。需要从[实战手册首页](site/_source/KnowledgeBase/实战手册/README.md)推荐时，在首页补一条链接。整理旧案例时保留原始笔记的路径、报错和结论。

## 记录配置相关的报错

- 同一目录共用的 Compose 或 Dockerfile 问题写入 `ISSUES.md`。跨项目的镜像构建问题放在 [Dockerfile/ISSUES.md](site/_source/Dockerfile/ISSUES.md)。
- 只影响某份 YAML 时，去掉扩展名再加 `.ISSUES.md`，例如 [docker-compose-nginxui.ISSUES.md](site/_source/DockerCompose/nginx/docker-compose-nginxui.ISSUES.md)。站点会把问题关联到对应文件。

问题文档使用普通 Markdown。标题保留能搜索到的错误关键词，正文按下面的顺序填写。

```markdown
# 服务名 · 报错关键词

## 环境与现象
写明系统、版本、配置文件、触发命令和脱敏后的原始报错。

## 排查过程
按实际顺序记录检查命令、关键输出，以及每一步确认或排除了什么。

## 处理与复测
写明改动、复测命令和前后差异。注明已验证修复、临时绕过或仍未解决。
```

## 本地预览

首次预览先按[站点运行指南](site/README.md#本地运行)安装 Ruby 和 Bundler 依赖。以下命令均从仓库根目录执行。

**第一步，审核并登记改过的文件。** 下面以仅新增 Web 示例为例。手工新建的文件也要先加入 Git，`sync` 才能识别。改动其他类型时，替换为实际文件路径，包括新增的变体、问题文档或手册首页。

```sh
dir=site/_source/DockerCompose/web-demo
docker compose -f "$dir/docker-compose-web-demo.yml" config --quiet
git add -- "$dir/docker-compose-web-demo.yml" "$dir/README.md"
git diff --cached -- "$dir"
python3 tools/site/new.py sync "$dir/docker-compose-web-demo.yml" "$dir/README.md"
git diff -- tools/site/public.sha256
```

如果写的是 Dockerfile 或知识库文章，审核后改用下面对应的一组命令。

```sh
# Dockerfile 和使用文档
dir=site/_source/Dockerfile/hello
git add -- "$dir/Dockerfile" "$dir/README.md"
python3 tools/site/new.py sync "$dir/Dockerfile" "$dir/README.md"

# 知识库文章
article="site/_source/KnowledgeBase/实战手册/编排与网络/配置校验.md"
git add -- "$article"
python3 tools/site/new.py sync "$article"
```

删除或重命名资料请按[全量刷新清单](site/README.md#全量刷新清单)处理。只改仓库根 README 或站点代码无需更新公开清单。

**第二步，构建并打开站点。** 已有预览进程时先按 Ctrl+C 停止，再执行以下命令。

```sh
(cd site && bundle exec jekyll build) &&
python3 tools/site/check-pages-output.py site/_site &&
(cd site && bundle exec jekyll serve)
```

打开 [本地预览](http://127.0.0.1:4000/)，按名称或用途搜索刚写的资料。核对分类、正文、命令和链接。多套配置还要逐个切换，确认操作步骤和问题文档对应正确。按 Ctrl+C 停止预览。遇到问题见[站点调试](site/README.md#调试与排错)。

## GitHub Pages

本地预览通过后，确认当前分支为 `main`，检查暂存区只包含本次资料和清单，提交说明按实际内容修改。本仓库的 `github` 远端指向 GitHub，`origin` 指向 Gitee。**推送到 GitHub 的 `main` 会更新线上站点。**

```sh
git add -- tools/site/public.sha256
git diff --cached --stat
git diff --cached --check
git commit -m "新增 Web 示例和操作指南"
git push github main
```

1. 在 [Compose Hub Pages](https://github.com/selfkit/docker-compose/actions/workflows/pages.yml) 找到本次提交，确认 `build` 和 `deploy` 都成功。
2. 打开 [Compose Hub 在线站点](https://docker.tannn.cn/)，搜索新增的文件名或标题，复查线上内容。

只想跑检查时，可在 **Run workflow** 中保持 `publish` 未勾选。这次运行不会生成独立预览网址。首次部署、手动发布和自定义域名见 [Pages 配置](site/README.md#github-pages-配置)。

[项目运行、开发与调试](site/README.md) · [站点测试工具](tools/site/README.md) · [许可证](LICENSE)
