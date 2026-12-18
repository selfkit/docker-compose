// 手写演示数据，不是仓库快照。
const data = [
  [
    "Redis 单机",
    1,
    "demo/redis/compose.yaml",
    "合成样例：宿主机 6378 映射到容器 6379。",
    "#e54a50",
    "services:\n  redis:\n    image: redis:7-alpine\n    ports:\n      - \"127.0.0.1:6378:6379\"\n    volumes:\n      - ./redis.conf:/usr/local/etc/redis/redis.conf:ro\n    command: [\"redis-server\", \"/usr/local/etc/redis/redis.conf\"]"
  ],
  [
    "Redis 集群端口",
    1,
    "demo/redis/cluster-ports.yaml",
    "合成片段：用于区分客户端端口和集群总线端口，不是完整集群。",
    "#e54a50",
    "services:\n  node-example:\n    image: redis:7-alpine\n    ports:\n      - \"127.0.0.1:7000:7000\"\n      - \"127.0.0.1:17000:17000\""
  ],
  [
    "MySQL 端口",
    1,
    "demo/mysql/compose.yaml",
    "合成片段：用于阅读端口；未提供初始化凭据。",
    "#1379af",
    "services:\n  mysql:\n    image: mysql:8.4\n    ports:\n      - \"127.0.0.1:3316:3306\""
  ],
  [
    "Nginx 站点",
    1,
    "demo/nginx/compose.yaml",
    "合成片段：浏览本机端口以及只读目录挂载。",
    "#139964",
    "services:\n  nginx:\n    image: nginx:alpine\n    ports:\n      - \"127.0.0.1:8080:80\"\n    volumes:\n      - ./conf:/etc/nginx/conf.d:ro"
  ],
  [
    "SQL Server 端口",
    1,
    "demo/mssql/sample.yaml",
    "合成片段：仅用来查找服务和 1433 端口。",
    "#7859ce",
    "services:\n  sqlserver:\n    image: mcr.microsoft.com/mssql/server:2022-latest\n    ports:\n      - \"127.0.0.1:1433:1433\""
  ],
  [
    "Elasticsearch 应用配置",
    2,
    "demo/search/elasticsearch.yml",
    "应用配置示意；合成 Compose 未挂载这个文件。",
    "#008994",
    "cluster.name: \"dock-example\"\nhttp.port: 9200"
  ],
  [
    "安装 Docker 引擎",
    3,
    "demo/docs/install.md",
    "合成教程：安装前检查系统与软件源。",
    "#316aea",
    "先确认操作系统及版本，再选择对应的官方安装说明。安装后运行 docker version 核对客户端和服务端。"
  ],
  [
    "端口与目录挂载",
    4,
    "demo/docs/ports.md",
    "合成笔记：说明宿主机、容器端口和相对路径。",
    "#316aea",
    "端口映射左侧是宿主机端口，右侧是容器端口。相对挂载应在完整项目目录核对。"
  ],
  [
    "容器日志占用磁盘",
    5,
    "demo/docs/docker-logs.md",
    "合成排障笔记：先确认日志驱动与占用，再评估轮转。",
    "#df8125",
    "先记录日志驱动和日志目录大小，再评估轮转设置。不要直接删除正在使用的日志文件。"
  ],
  [
    "安装源元数据下载失败",
    5,
    "demo/docs/repository-error.md",
    "合成案例：Cannot download repomd.xml。",
    "#df8125",
    "记录失败的仓库和系统版本，检查 DNS、代理与软件源 URL。修复后重新刷新软件源并验证。"
  ],
  [
    "Redis 配置",
    2,
    "demo/redis/redis.conf",
    "合成片段：对应 Redis 单机的配置挂载。",
    "#ec4242",
    "protected-mode yes\nport 6379\nappendonly yes"
  ],
  [
    "Elasticsearch 单机",
    1,
    "demo/search/compose.yaml",
    "合成片段：环境变量配置，没有挂载同组应用配置。",
    "#008994",
    "services:\n  search:\n    image: elasticsearch:8.17.0\n    environment:\n      discovery.type: single-node\n    ports:\n      - \"127.0.0.1:9200:9200\""
  ]
];
