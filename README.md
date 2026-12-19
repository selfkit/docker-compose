# Compose Hub · Docker 速查台

> **公开示例版**　仅保留站点、说明文档、Compose 和 Dockerfile 示例。SQL、环境文件、证书、密钥、运行数据和配套私有配置未随仓库提供。请先按实际环境补齐依赖和 `REPLACE_ME` 参数。文档中的目录树描述完整环境，公开示例不能直接部署。

遇到报错先看 [故障速查](site/_source/KnowledgeBase/实战手册/故障速查.md)，按关键字查命令、判断依据和复测方法。完整专题见 [Docker 实战手册](site/_source/KnowledgeBase/实战手册/README.md)。[Compose Hub](https://docker.tannn.cn/) 支持全文搜索和浏览器直连 OpenAI 兼容接口、Claude Messages。

## 我要新增什么

| 目标 | 从这里开始 |
| --- | --- |
| 一条命令生成目录、模板和公开清单 | [一键新增资料](#一键新增资料) |
| 新服务或同一服务的另一套配置 | [新建 Compose 入口和操作文档](site/README.md#新建-compose-服务) |
| 新的镜像构建示例或知识库文章 | [新建 Dockerfile](site/README.md#新建-dockerfile) · [新建知识库文章](site/README.md#新建知识库文章) |
| 把本地修改发布到网站 | [审核文件、更新清单并发布](site/README.md#审核与发布) |
| 新的 AI 模型、服务商或对话 | [新增或切换 AI 连接](#新增或切换-ai-连接) · [新建对话](#新建对话) |
| 给站点增加快捷提问、接口协议或一级分类 | [扩展站点功能](site/README.md#扩展站点功能) |

## 一键新增资料

在 **Git 仓库根目录** 使用 Python 3.9 或更高版本，无需安装 Python 依赖。比如新建 PostgreSQL 服务，运行以下命令。

```sh
python3 tools/site/new.py compose postgres
```

按提示填写 **显示名称 → 用途分类 → 简短用途 → 功能简介**。例如依次填 `PostgreSQL`、`数据存储`、`关系数据库`、`为开发环境提供可持久化的 SQL 数据库。`。分类可以选已有编号，也可以直接输入新名称。回车跳过分类会归入「其他」。

脚本把这四项写入同目录的 `README.md`。以后只需改这一处，左侧分组、详情简介和用途搜索会在构建时更新。**模板里的服务只是占位示例**，例如创建 `postgres` 后仍需把示例 Nginx 换成实际的 PostgreSQL 配置和操作步骤。

下面是其他常用命令。已提供的字段会跳过提问。自动化环境可用 `--no-input` 跳过全部提问，标准输入不是终端时也会跳过。查看完整参数用 `python3 tools/site/new.py compose --help`。

```sh
# 新服务，生成 DockerCompose/web-demo/docker-compose-web-demo.yml 和 README.md
python3 tools/site/new.py compose web-demo --title "Web 示例" --category "网络与网关" \
  --summary "静态网站" --description "在本机预览静态页面。" --no-input

# 同一服务再加一套配置，生成 docker-compose-web-demo-dev.yml
python3 tools/site/new.py compose web-demo --variant dev

# 新镜像，生成 Dockerfile/apps/hello/Dockerfile 和 README.md
python3 tools/site/new.py dockerfile apps/hello --title "Hello 示例镜像"

# 新文章，生成 KnowledgeBase/实战手册/现场排障/磁盘排查.md
python3 tools/site/new.py article "现场排障/磁盘排查" --title "如何定位磁盘占用"
```

以上路径均在 `site/_source/` 下。脚本会创建缺少的目录，拒绝覆盖已有文件。它用 `git add --intent-to-add` 让本地构建识别新路径，只更新新文件在 `tools/site/public.sha256` 中的摘要。**文件正文需要自己审核、暂存和提交。**

### 编辑、验证和发布

1. 替换模板中的镜像、参数、操作和验收方法。新增变体会保留原有 `README.md`，按脚本提示补上 `## [docker-compose-web-demo-dev.yml](docker-compose-web-demo-dev.yml)` 及使用步骤。需要自定义「默认版」「开发版」等名称时，参考[多配置写法](site/README.md#同一服务的多套配置)。分类手册里的推荐链接按需补充。
2. 检查变动，去掉密钥和私有信息。用 `sync` 刷新本次审核过的文件。下面以只新增第一条 Web 示例为例，在仓库根目录执行。

```sh
dir=site/_source/DockerCompose/web-demo
git diff -- "$dir"
docker compose -f "$dir/docker-compose-web-demo.yml" config --quiet
python3 tools/site/new.py sync "$dir/docker-compose-web-demo.yml" "$dir/README.md"
git diff -- tools/site/public.sha256
(cd site && bundle exec jekyll build) && python3 tools/site/check-pages-output.py site/_site
```

3. [本地预览](#本地预览)通过后，回到仓库根目录检查待提交内容。以下发布示例假设当前分支为 `main`，GitHub 远端名为 `github`。

```sh
dir=site/_source/DockerCompose/web-demo
git add -- "$dir/docker-compose-web-demo.yml" "$dir/README.md" tools/site/public.sha256
git diff --cached --stat
git diff --cached --check
git commit -m "新增 Web 示例和操作指南"
git push github main
```

文章只需校验内容和站点，例如 `python3 tools/site/new.py sync "site/_source/KnowledgeBase/实战手册/现场排障/磁盘排查.md"`。若同时更新了手册首页，一并传入首页路径。手工新建、删除或重命名资料的流程见[审核与发布](site/README.md#审核与发布)。

## 仓库目录

| 目录 | 用途 |
| --- | --- |
| [site/](site/) | Jekyll 页面、前端资源和目录生成插件 |
| [site/_source/](site/_source/) | 三类公开资料，审核后的内容进入站点索引，目录本身不发布 |
| [design/](design/) | 界面原型及设计说明 |
| [tools/site/](tools/site/) | 站点测试和校验工具 |

从 [容器操作手册](site/_source/DockerCompose/README.md)、[Dockerfile 构建手册](site/_source/Dockerfile/README.md) 或 [Docker 实战手册](site/_source/KnowledgeBase/实战手册/README.md) 开始阅读。运行 Compose 前进入 `site/_source/DockerCompose/<组路径>/`，构建镜像时进入对应的 `site/_source/Dockerfile/<组路径>/`。已忽略的本机运行数据不会跟随 Git 文件迁移，重启旧容器前先核对绑定挂载的数据目录。

## 原始资料与站点目录设计

**Docker Compose 和 Dockerfile 默认按用途浏览。** 可以从「自动化与消息 → Node-RED」找到流程自动化示例，从「应用运行环境 → Java 8 + OpenResty」找到旧项目的镜像构建方式。切换到「按目录」能看原有文件树，浏览器会记住选择。知识库继续按专题和原始笔记浏览。

顶部数字统计文件数，左侧用途分组统计目录数。同目录的多份 YAML 共用一行，右侧按名称切换配置，例如 Redis 的单机版与集群版。链接、收藏、最近浏览和 AI 引用仍定位到具体文件。

### 导航树与源目录

在「按目录」视图中，左侧按「组 → 子组 → 文件」展开，组可以同时包含文件和任意层级的子组。下图节选实际源目录，标注了只在详情中显示的资料。

```text
site/_source/
├── Dockerfile/
│   ├── README.md                         共用构建说明
│   ├── ISSUES.md                         共用构建问题
│   ├── jar/
│   │   ├── Dockerfile                    入口
│   │   └── README.md                     使用文档
│   └── sentinel-dashboard/
│       └── nacos/
│           └── Dockerfile                子组入口
├── DockerCompose/
│   ├── README.md                         容器操作手册目录
│   ├── redis/
│   │   ├── docker-compose-redis.yml      单机入口
│   │   ├── docker-compose-redis-cluster.yml
│   │   ├── README.md                     共用操作文档
│   │   ├── conf/redis.conf               单机关联文件
│   │   └── cluster/node1/conf/redis.conf 集群关联文件之一
│   ├── mysql/
│   │   ├── docker-compose-mysql.yml
│   │   ├── README.md                     操作文档
│   │   ├── ISSUES.md                     场景问题文档
│   │   └── conf/my.cnf                   关联文件
│   └── 2024framework/
│       └── docker-compose-2024.yml
└── KnowledgeBase/                        页面显示为「知识库」
    ├── 实战手册/
    │   ├── README.md                     知识库默认入口
    │   └── 编排与网络/
    │       └── 容器外网不通.md
    ├── README.md                         原始笔记索引
    └── Docker/
        └── 基础/
            ├── 01-Docker是什么.md
            └── 18-docker-compose.md
```

- **组跟着原目录走。** Dockerfile 在自己的构建目录下显示；Compose 同目录的多份 YAML 各自是一个可打开的入口，不拼成一份。目录既可以直接有文件，也可以继续有子组。导航只显示有入口或有子入口的目录；纯附件目录在详情的「关联文件」里展开。
- **沿用实际结构。** [2024framework](site/_source/DockerCompose/2024framework/) 保持一个组合目录，内部各容器不是额外的部署入口。[Windows](site/_source/DockerCompose/Windows/) 和 [linux](site/_source/DockerCompose/linux/) 作为原有目录组保留，不做一级类型，也不凭目录名推断兼容性。新内容仍优先放到同服务目录；平台差异小就写到操作文档，需要不同配置才并排加 YAML。通过源文件或说明确认差异，不从文件名擅自合并。
- **按文件内容识别入口。** `DockerCompose/` 下的 YAML 必须有顶层 `services` 映射。只有 `include` 的文件不会生成入口，含 `services` 的覆盖文件会单独显示。Dockerfile 保留其构建上下文。知识库中每个 `.md` 文件都是独立文章，包括各级 `README.md` 和 `问题.md`。

知识库首页按现场现象和任务组织。**原始笔记**是侧栏分组，源文件仍留在原路径，旧链接和收藏继续有效。新增专题请注明环境、验证过程、参考原文和实际结论，区分已验证修复、临时绕过与未解决的案例。

### 文件详情：三种类型各用自己的模板

| 类型 | 主内容 | 按实际内容增减 |
| --- | --- | --- |
| Docker Compose | 选中的一份 Compose YAML | 操作文档、场景问题文档、关联文件树 |
| Dockerfile | 选中的 Dockerfile | 使用文档、问题文档 |
| 知识库 | 选中的一篇 Markdown | 保留原标题和代码块；小节可用于搜索与定位，但仍属于同一篇文章 |

以下文档规则只用于 Docker Compose 和 Dockerfile，文档与主文件同目录存放，不单独占用导航入口。

- **操作与使用。** `README.md` 是组内共用说明。多入口组用 YAML 文件名作为二级标题，分别列出服务、端口与操作命令。分类根目录的手册用于查找资料，不作为部署入口。`Dockerfile/README.md` 和 `Dockerfile/ISSUES.md` 是跨组共用参考，与具体构建目录的说明分开展示。
- **场景与问题。** `ISSUES.md` 收录组内共用的场景问题。仅适用某个入口时使用 `<主文件去掉扩展名>.ISSUES.md`，例如 [Nginx UI 的问题文档](site/_source/DockerCompose/nginx/docker-compose-nginxui.ISSUES.md) 只关联 `docker-compose-nginxui.yml`。排障正文放在问题文档中，操作文档用相对链接引用。没有对应资料就隐藏栏目，不生成空文件。
- **关联文件。** 每份 Compose 单独解析服务挂载。例如 [Redis](site/_source/DockerCompose/redis/) 单机显示 `conf/redis.conf`，集群显示 `cluster/node1/conf/redis.conf` 等节点路径。目录挂载下的示例会标出实际挂载来源。Redis、MySQL、Nginx 的示例由站点单独编写，原配置未公开。其他挂载仅列出目标服务和路径。环境文件、证书和外部依赖只在关联面板提示数量。

### Jekyll 如何渲染

1. [目录插件](site/_plugins/catalog.rb) 在构建时核对 Git 跟踪文件与[公开清单](tools/site/public.sha256)，静态读取 YAML、Dockerfile 和 Markdown。构建不执行示例脚本，不读取真实环境变量。
2. Jekyll 从服务目录的 [README 文件头](site/README.md#维护用途信息)读取用途，从 Compose 配置提取镜像、端口、服务数与挂载数，从 Dockerfile 提取基础镜像和声明端口。浏览器使用同一份 `assets/data/catalog.js` 生成两种导航和搜索结果。复制当前地址可直接分享具体文件与标签页。
3. 新增或修改公开资料后，按[站点说明](site/README.md)更新清单并重建。发布流程会校验产物路径、正文摘要及桌面和手机交互。

## AI 助手

### 新增或切换 AI 连接

可保存多套连接，在 AI 助手顶部的下拉框切换。每套连接有独立的历史。想让同一服务的两个模型分开保留对话，选 **＋ 新增连接** 并分别命名。直接编辑已有连接的模型 ID 会沿用该连接的对话。

1. 通过 [Compose Hub](https://docker.tannn.cn/) 或本机预览打开 **API 设置**。已有配置时，先按需 **导出 JSON**。未配置就发送会打开设置框，已输入的问题会保留。
2. 先选协议和地址，再填写服务商提供的完整模型 ID 和个人 API Key，密钥无需加 `Bearer`。切换协议或编辑地址会清空表单中的密钥。
3. 核对表单里的 **POST** 地址，点击 **测试连接**。这会向所选模型发送“仅回复 OK”，测试和聊天均可能计费。成功后点击 **保存连接**，再发送问题。更换地址或协议会另存为新连接，原连接和对话保留。

| 协议 | API 地址示例 | 最终请求路径 |
| --- | --- | --- |
| OpenAI · Chat Completions | `https://api.openai.com/v1` | `/v1/chat/completions` |
| OpenAI 兼容网关 | `https://api.example.com/proxy/v1` | `/proxy/v1/chat/completions` |
| Claude · Messages | `https://api.anthropic.com/v1/messages` | 按所填完整地址请求 |

OpenAI 也可直接填写以 `/chat/completions` 结尾的完整地址。远程接口使用 HTTPS，本机 `localhost` 和 `127.0.0.1` 可使用 HTTP。连接失败时先检查地址、模型和密钥。浏览器跨域请求需要服务商允许当前站点来源、POST 和对应的请求头，OpenAI 兼容服务需允许 `Authorization` 和 `Content-Type`。

**用文件新建连接**时，将下面内容保存为本地 `my-model.json`，替换地址和模型 ID。点 **导入 JSON** 后核对地址，补填密钥，再测试和保存。导入只回填表单，不发请求。Claude 配置使用 `"protocol": "claude"` 和完整 Messages 地址。

```json
{
  "version": 1,
  "name": "开发环境",
  "protocol": "openai",
  "url": "https://api.example.com/v1",
  "model": "REPLACE_ME"
}
```

**连接和密钥分开保存。** 浏览器在 `localStorage` 中保存连接名称、协议、地址、模型和偏好。密钥默认只在当前页面内存中，刷新后需要补填。勾选保留密钥才会将它明文写入本标签页的 `sessionStorage`。只用个人受限密钥，请勿把密钥写进地址。

**导出 JSON** 备份当前表单中的一套连接，不含聊天记录，默认省略密钥。勾选导出密钥会将 `key` 明文写入文件，请勿分享或提交到仓库。导入后保存会创建新连接。

### 新建对话

1. 打开要询问的资料，在 **AI 助手** 点 **＋**，或在 **AI 工作台** 点 **新对话**。新对话默认引用当前文件，包括临时编辑内容。普通聊天可点引用旁的 **×** 移除文件。
2. 用 **引用资料** 添加其他文件，核对内容后按 Enter 发送，Shift + Enter 换行。追问会重发当前对话中成功的历史轮次。同一文件内容未变时，新一轮只附路径，内容变化时再附新版。移除当前引用不会删除前文，想减少长对话的上下文可新建对话。
3. 只引用一份 Compose 或 Dockerfile 时，可要求模型“给出完整文件，用标注 yaml 或 dockerfile 的代码块返回”。点 **对比草稿** 检查差异，再决定是否 **应用到临时草稿**。要新增独立入口，请下载代码，按[新增资料流程](site/README.md#增加或更新资料)另存、审核并发布。网页不会写回仓库。

完整回复支持标题、列表、表格和代码高亮。默认在当前浏览器的 `localStorage` 保存对话和已发送的引用原文，**包括发送时的编辑草稿**。共享设备上可在连接设置里取消保存并点击 **保存连接**，移除该连接的本地历史副本。AI 工作台可继续、删除单段对话或 **清空历史**。**删除连接** 会同时删除该连接的本机对话。不同域名间不共享这些记录。

## 本地预览

安装 Ruby 3.3 或更高版本和 Bundler，在仓库根目录执行：

```sh
cd site
# brew install rbenv ruby-build
# rbenv install 3.3.8
# eval "$(rbenv init - zsh)"
# rbenv local 3.3.8
# gem sources --add https://rubygems.org/ --remove https://gems.ruby-china.com/
gem install bundler
bundle install
bundle exec jekyll serve
```

打开 http://127.0.0.1:4000/。详情见 [站点说明](site/README.md)；许可证见 [LICENSE](LICENSE)。

## GitHub Pages

在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，并保持 `main` 为默认分支。

- **自动发布**　推送到 GitHub 的 `main` 后，[Compose Hub Pages](.github/workflows/pages.yml) 自动测试新增脚本和 AI 协议，构建 Jekyll，核验公开文件、手册链接以及桌面和手机交互。全部通过才上传并部署。
- **手动检查**　在 **Actions → Compose Hub Pages → Run workflow** 运行，默认只验收。需要手动重新部署时，选择默认分支并勾选 `publish`。

工作流只上传核验通过的 Jekyll 静态产物，`site/_source/` 和原型目录不在其中。**这不等于从 Git 仓库或历史中移除原资料。** 若 GitHub 仓库本身公开，源码仍可能被访问；请先检查既有配置、SQL、密钥文件和历史，不要把产物检查当作仓库脱敏。公开清单验证文件是否经过确认，无法判断文件内容是否敏感。

### 绑定自定义域名

以下以 `dock.example.com` 为例，请把 `example.com` 换成自己的域名。如果根域名已有网站，建议使用子域名，这样可以保留原网站的解析。

1. 打开[仓库的 Pages 设置](https://github.com/selfkit/docker-compose/settings/pages)，确认 **Source** 为 **GitHub Actions**。在 **Custom domain** 填入 `dock.example.com` 并点击 **Save**。只填域名，省略 `https://` 和路径。
2. 到域名服务商的 DNS 控制台，按下表选择与你保存的域名对应的方案。TTL 保持默认即可。

   | 访问域名 | 主机记录 | 类型 | 记录值 |
   | --- | --- | --- | --- |
   | 子域名 `dock.example.com` | `dock` | CNAME | `selfkit.github.io` |
   | 根域名 `example.com` | `@` | A | 分别添加四条记录，每条填一个 IP，见下方 |

   根域名的四个 IPv4 地址为 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`。子域名只需一条 CNAME，目标固定为 `selfkit.github.io`，不要附加 `/docker-compose`。
3. 回到 Pages 设置，等待 DNS 检查通过。打开 [Actions](https://github.com/selfkit/docker-compose/actions) → **Compose Hub Pages → Run workflow**，选择默认分支，勾选 **publish** 并运行。工作流会读取 Pages 的站点路径并重新构建 Jekyll，无需手改 `baseurl` 或提交 `CNAME` 文件。
4. 证书签发后，在 Pages 设置中勾选 **Enforce HTTPS**。打开 `https://dock.example.com/`，确认首页样式正常、左侧目录能打开文章。自定义域名直接从根路径访问。

如果 DNS 检查未通过，运行 `dig +short dock.example.com CNAME`，预期返回 `selfkit.github.io.`。使用根域名时运行 `dig +short example.com A`，核对上面四个 IP。DNS 传播和 HTTPS 选项启用各可能需要最多 24 小时。详见 [GitHub Pages 自定义域名指南](https://docs.github.com/zh/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)。
