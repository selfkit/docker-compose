# Compose Dock · Docker 速查台

> **公开示例版**　仅保留站点、说明文档、Compose 和 Dockerfile 示例。SQL、环境文件、证书、密钥、运行数据和配套私有配置未随仓库提供。请先按实际环境补齐依赖和 `REPLACE_ME` 参数。文档中的目录树描述完整环境，公开示例不能直接部署。

Docker Compose 示例、Dockerfile、配套配置和运维手册，以及用于浏览资料的 Jekyll 静态站。目前站点只展示演示数据，原资料还未接入搜索或页面。

| 目录 | 用途 |
| --- | --- |
| [site/](site/) | Jekyll 页面、前端资源和演示数据 |
| [site/_source/](site/_source/) | 按三类存放的原始资料，保留服务内部路径，不随站点发布 |
| [design/](design/) | 界面原型及设计说明 |
| [tools/site/](tools/site/) | 站点测试和校验工具 |

从 [容器操作手册](site/_source/DockerCompose/README.md)、[Dockerfile 构建手册](site/_source/Dockerfile/README.md) 或 [Docker 知识库](site/_source/KnowledgeBase/README.md) 开始阅读。运行 Compose 前进入 `site/_source/DockerCompose/<组路径>/`，构建镜像时进入对应的 `site/_source/Dockerfile/<组路径>/`。已忽略的本机运行数据不会跟随 Git 文件迁移，重启旧容器前先核对绑定挂载的数据目录。

## 原始资料与站点目录设计

**一级分类固定为 Dockerfile、Docker Compose、知识库，分类下按目录递归分组。** 源资料已经按这三类整理。以下导航和详情是 Jekyll 的渲染约定，当前演示站尚未接入。

### 导航树与源目录

左侧导航按「分类 → 组 → 子组 → 文件」展开，组可以同时包含文件和任意层级的子组。下图节选实际源目录，标注了只在详情中显示的资料。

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
- **附件边界。** 配套资源目录里的说明随资源保留，例如 FunASR 的 HTML5 客户端文档。保留原挂载和构建路径，不把配置搬进统一的附件目录。
- **关联文件按原相对路径渲染目录树：目录可展开，点击文件预览内容。** [Redis](site/_source/DockerCompose/redis/) 单机的树可显示 `conf/redis.conf`，集群的树则显示 `cluster/node1/conf/redis.conf` 等实际节点配置；同名文件不会被压平。[MySQL](site/_source/DockerCompose/mysql/) 会显示 `conf/my.cnf` 在挂载目录之下；[FastGPT](site/_source/DockerCompose/FastGPT/) 的 JSON、工具脚本和其他依赖按真实目录显示，并区分「实际引用」与「同组参考」。不同入口的文件树分别生成，不能把整个组的附件一律当成每份 YAML 的依赖。
- **只展示可公开的内容。** 挂载、`env_file`、`include`、`extends` 和构建路径用于确认关联；变量或外部路径无法静态确认时标明待确认。密钥、私有环境文件等不能预览、下载或进入索引；必要时只提示存在一项未公开依赖，不给原件链接。可公开的脚本、配置和 HTML 默认按文本查看，不执行。

### Jekyll 如何渲染

1. **构建前生成数据。** 由 `tools/site/` 读取 `site/_source/` 的 Git 跟踪路径并做静态识别，生成「类型 → 目录组 → 文件」树。每个主文件携带自己的文档、问题和附件树引用。仅对不明确的文档归属、覆盖关系和发布许可作人工登记，不让日常新增文件都维护一份菜单。静态识别不执行脚本、不启动 Compose、不展开真实环境变量。
2. **Jekyll 只负责呈现。** 临时站点源目录里的 [`_data`](https://jekyllrb.com/docs/datafiles/) 存放已审核的目录树和详情元数据。一个递归模板画左侧组和子组，一个关联树组件展开目录并切换文件，三种详情模板按类型显示内容。文件用路径生成稳定链接，遵守 Pages 的 `baseurl`；搜索索引也从同一份审核结果生成，构建时把文档相对链接和小节锚点转换为对应详情页内的链接，浏览器不读取原始目录。
3. **先做最小验证，不改当前发布。** 用 Redis 验证同组多 YAML 与各自附件树，用 `Dockerfile/jar/` 验证构建文件加使用说明，用 `KnowledgeBase/Docker/基础/` 验证逐篇 Markdown 与嵌套组。再用 Nginx 和 2024framework 验证多入口与组合不拆。原始目录继续排除在构建产物之外，现有的五文件演示发布限制不变。

## 本地预览

安装 Ruby 3.3 或更高版本和 Bundler，在仓库根目录执行：

```sh
cd site
# brew install rbenv ruby-build
# rbenv install 3.3.8
# eval "$(rbenv init - zsh)"
# rbenv local 3.3.8
gem install bundler
bundle install
bundle exec jekyll serve
```

打开 http://127.0.0.1:4000/。详情见 [站点说明](site/README.md)；许可证见 [LICENSE](LICENSE)。

## GitHub Pages

确认仓库可以公开后，推送到 GitHub 远端（本仓库的 `github`，不是 Gitee 的 `origin`）。在 GitHub 仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，然后到 **Actions → Compose Dock Pages → Run workflow**：

- `publish` 默认关闭：只构建和验收，不部署。
- 从默认分支运行并勾选 `publish`，才会发布演示站。实际地址以工作流的部署输出为准。普通推送不会触发发布。

工作流只上传核验通过的 Jekyll 静态产物，`site/_source/` 和原型目录不在其中。**这不等于从 Git 仓库或历史中移除原资料。** 若 GitHub 仓库本身公开，源码仍可能被访问；请先检查既有配置、SQL、密钥文件和历史，不要把产物检查当作仓库脱敏。正式数据的清洗、索引与发布名单将在后续确定。
