# Compose Hub · Docker 速查台

> **公开示例版**　仅保留站点、说明文档、Compose 和 Dockerfile 示例。SQL、环境文件、证书、密钥、运行数据和配套私有配置未随仓库提供。请先按实际环境补齐依赖和 `REPLACE_ME` 参数。文档中的目录树描述完整环境，公开示例不能直接部署。

Docker Compose 示例、Dockerfile、配套配置和运维手册，以及用于浏览资料的 Jekyll 静态站。站点从公开资料生成导航、详情和全文搜索，AI 助手可由浏览器直连 OpenAI 兼容接口。

| 目录 | 用途 |
| --- | --- |
| [site/](site/) | Jekyll 页面、前端资源和目录生成插件 |
| [site/_source/](site/_source/) | 三类公开资料，审核后的内容进入站点索引，目录本身不发布 |
| [design/](design/) | 界面原型及设计说明 |
| [tools/site/](tools/site/) | 站点测试和校验工具 |

从 [容器操作手册](site/_source/DockerCompose/README.md)、[Dockerfile 构建手册](site/_source/Dockerfile/README.md) 或 [Docker 知识库](site/_source/KnowledgeBase/README.md) 开始阅读。运行 Compose 前进入 `site/_source/DockerCompose/<组路径>/`，构建镜像时进入对应的 `site/_source/Dockerfile/<组路径>/`。已忽略的本机运行数据不会跟随 Git 文件迁移，重启旧容器前先核对绑定挂载的数据目录。

## 原始资料与站点目录设计

**一级分类固定为 Dockerfile、Docker Compose、知识库，分类下按目录递归分组。** 顶部导航显示分类和入口数量。选中分类后，左侧显示对应目录，点击文件查看详情。

### 导航树与源目录

左侧导航按「组 → 子组 → 文件」展开，组可以同时包含文件和任意层级的子组。下图节选实际源目录，标注了只在详情中显示的资料。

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
    ├── README.md                         独立文章
    └── Docker/
        └── 基础/
            ├── 01-Docker是什么.md
            └── 18-docker-compose.md
```

- **组跟着原目录走。** Dockerfile 在自己的构建目录下显示；Compose 同目录的多份 YAML 各自是一个可打开的入口，不拼成一份。目录既可以直接有文件，也可以继续有子组。导航只显示有入口或有子入口的目录；纯附件目录在详情的「关联文件」里展开。
- **沿用实际结构。** [2024framework](site/_source/DockerCompose/2024framework/) 保持一个组合目录，内部各容器不是额外的部署入口。[Windows](site/_source/DockerCompose/Windows/) 和 [linux](site/_source/DockerCompose/linux/) 作为原有目录组保留，不做一级类型，也不凭目录名推断兼容性。新内容仍优先放到同服务目录；平台差异小就写到操作文档，需要不同配置才并排加 YAML。通过源文件或说明确认差异，不从文件名擅自合并。
- **主文件和附件分开识别。** 有顶层 `services` 映射的是 Compose 候选；纯 `include` 入口、合并覆盖文件等由显式规则确认。普通应用 YAML、JSON、CONF 和辅助脚本不能因为存在于组里就变成启动入口。Dockerfile 保留其构建上下文；知识库用原目录下的 Markdown 做页面，包括知识库首页、各级 `README.md` 和 `问题.md`，每个 Markdown 文件都是一篇独立文章，脚本不进入导航。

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
2. Jekyll 将资料写入 `assets/data/catalog.js`。浏览器根据相对路径生成目录树和搜索结果，以 URL 片段保存入口与当前标签页。复制当前地址可直接分享。
3. 新增或修改公开资料后，按[站点说明](site/README.md)更新清单并重建。发布流程会校验产物路径、正文摘要及桌面和手机交互。

## AI 助手

1. 通过 HTTPS 或本机预览打开站点，点击 **API 设置**。选择 OpenAI Chat Completions，填写服务商的 Base URL（例如 `https://api.openai.com/v1`）、模型 ID 和个人 API Key。也可填写完整的 `/chat/completions` 地址，发送前请核对表单下方的 POST 地址。
2. 点击 **测试连接** 发出一次简短的真实请求，成功后点击 **保存连接**。测试和聊天均可能计费。第三方接口须允许本站跨域 POST，并允许 `Authorization` 和 `Content-Type` 请求头。HTTPS 站点之外仅允许本机回环 HTTP 接口。
3. 在侧栏或 AI 工作台提问。发送前检查引用，当前文件可能包含你编辑的草稿。可以移除引用后普通聊天。追问会带上之前成功轮次的问题、引用和回答。要移除历史上下文，请新建对话。Enter 发送，Shift + Enter 换行。
4. **导出 JSON** 默认不含密钥。勾选包含密钥会导出明文文件，请勿分享、提交或放入站点目录。**导入 JSON** 仅回填设置，确认服务地址和模型后再保存。

浏览器直接请求所填服务，无后端代管密钥。请使用个人受限密钥，不在公开页面预置共享密钥。默认刷新即清除配置和会话；勾选保留连接后，密钥以明文保存在本标签页的 `sessionStorage` 中，清除配置可删除。模型生成的代码需自行审核，对比和应用只修改当前页面的临时草稿。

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

确认仓库可以公开后，推送到 GitHub 远端（本仓库的 `github`，不是 Gitee 的 `origin`）。在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，然后到 **Actions → Compose Hub Pages → Run workflow**：

- `publish` 默认关闭：只构建和验收，不部署。
- 从默认分支运行并勾选 `publish`，才会发布站点。实际地址以工作流的部署输出为准。普通推送不会触发发布。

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
