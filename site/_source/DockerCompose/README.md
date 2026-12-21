# Docker Compose 操作手册

在站点左侧按用途或目录选择服务。每份 YAML 是一个独立入口，同一服务有多份配置时，在详情页选择具体方案。端口按 `宿主机:容器` 书写，带变量的端口以本地解析结果为准。

在对应组目录执行命令。首次启动前检查数据卷、外部网络、示例凭据和端口。维护旧项目时沿用原来的 `-p` 项目名，避免误建第二套资源。

## 常用服务与操作提示

| 服务组 | 操作提示 |
| --- | --- |
| [2024 开发框架](2024framework/README.md) | 同一入口管理 MySQL、ZooKeeper、Nacos 和 Apollo |
| [FastGPT 与 pgvector](FastGPT/README.md) | 先检查数据库和模型服务是否就绪，再在 OneAPI 添加模型并从 FastGPT 验证调用 |
| [TuGraph 图数据库](TuGraph/README.md) | 使用浏览器查看图数据，应用程序可按协议选择 Bolt 或 RPC 端口 |
| [Windows 开发组件](Windows/README.md) | 按项目选择基础组件、服务治理或数据同步入口 |
| [Canal 数据同步](canal/README.md) | 用于 MySQL 数据同步 |
| [Langchain-Chatchat](chatchat/README.md) | Chatchat 和 Xinference 使用宿主机网络 |
| [Apache Doris](doris/README.md) | 先检查 FE、BE 两个服务，再通过 MySQL 协议或 Web 界面验证集群 |
| [Elasticsearch](elasticsearch/README.md) | 按是否需要 Kibana 和 Cerebro 选择入口 |
| [邮件服务](email/README.md) | 启动前先核对域名解析、邮件端口和证书，发送测试邮件后再配置客户端 |
| [Excalidraw 白板](excalidraw/README.md) | 通过宿主机 5000 端口打开白板 |
| [Flink 与 Dinky](flink/README.md) | 将 Flink 任务管理与 Dinky 控制台一起部署 |
| [FunASR 语音识别](funasr/README.md) | 离线文件和实时语音使用不同入口，客户端要连接对应的宿主机端口 |
| [Gitness](gitness/README.md) | Web 页面和 Git SSH 使用不同端口 |
| [Grafana](grafana/README.md) | 先通过 8401 端口验证仪表盘，再按需配置反向代理 |
| [Graylog 日志检索](graylog/README.md) | 先生成密钥和管理员密码摘要，再启动 MongoDB、OpenSearch 和 Graylog，手动创建日志输入 |
| [Apache IoTDB](iotdb/README.md) | 以单机模式运行时序数据库，客户端连接宿主机的 6667 端口 |
| [Java 应用](jar/README.md) | 先准备应用 JAR、依赖与挂载目录，再启动服务 |
| [Jupyter Notebook](jupyter/README.md) | 按工作负载选择 Spark 或 TensorFlow |
| [Linux 容器管理与监控](linux/README.md) | Portainer 用于管理容器，Prometheus 和 Node Exporter 用于采集与查询指标 |
| [Milvus 向量数据库](milvus/README.md) | 检查 etcd、MinIO 和 Milvus 状态，再打开 Attu 管理界面 |
| [MinIO 对象存储](minio/README.md) | 区分对象存储 API 与管理控制台，客户端应使用 API 端口 |
| [Microsoft SQL Server](mssql/README.md) | 核对许可设置与管理员密码后启动 |
| [MySQL](mysql/README.md) | 启动前核对 `conf/my.cnf`、数据目录和初始化 SQL |
| [导航页](navigation/README.md) | 从 Oasis 和 VAM Nav 中选择一种导航页，按各自配置设置链接与环境变量 |
| [Nexus 仓库](nexus/README.md) | 先完成管理端初始化，再设置访问前缀、镜像仓库与反向代理 |
| [Nginx 与 OpenResty](nginx/README.md) | 按用途选择 Web 服务、管理界面或证书工具 |
| [NocoDB](nocodb/README.md) | 启动后通过 8122 端口访问仪表盘 |
| [Node-RED](node-red/README.md) | 通过 1880 端口打开流程编辑器，按流程需求核对其他对外端口 |
| [Nuxt / Nitro](nuxt/README.md) | 准备自己的 Node 服务端构建产物，核对接口地址后在本机 3010 端口预览 |
| [Omniscient 网关](omniscient/README.md) | 核对网关配置和应用地址后，从宿主机 3000 端口验证服务 |
| [Redis 单机与集群](redis/README.md) | 单机使用 `conf/redis.conf` |
| [Apache RocketMQ](rocketmq/README.md) | 先核对 `conf/broker.conf` 中的地址，再检查 NameServer、Broker 和 Proxy 的状态 |
| [Apache ShenYu](shenyu/README.md) | 先选定数据库并完成初始化，再验证管理端和网关 |
| [TDengine](tdengine/README.md) | 按客户端协议核对端口和数据目录 |
| [TeamCity](teamcity/README.md) | 首次启动后通过 Web 页面完成初始化，后续重启应复用原来的数据和日志目录 |
| [文件传输](transferfiles/README.md) | Transfer Files 与 PairDrop 都默认占用 3000 端口 |
| [vLLM 向量服务](vllm/README.md) | 在 `models/Qwen3-Embedding-8B` 准备模型文件 |
| [Xinference](xinference/README.md) | 当前配置申请 NVIDIA GPU，并把本地 `xinference/` 挂载到容器内的 `/root/.xinference` |
| [XXL-JOB](xxljob/README.md) | 先验证调度中心和数据库，再检查调度中心能否访问执行器 |

## 启动前需要处理的入口

- [Windows 基础组件缺少 Nacos 环境文件](Windows/docker-compose-perter-basics-module.ISSUES.md)
- [Windows cloud 的 Nacos 端口冲突](Windows/docker-compose-cloud.ISSUES.md)
- [Elasticsearch 多节点方案中的 Kibana 依赖](elasticsearch/docker-compose-elasticsearch-share.ISSUES.md)
- [XXL-JOB 缺少 MySQL 服务定义](xxljob/ISSUES.md)

## 延伸阅读

[Compose 参数与环境变量](../KnowledgeBase/Docker/Compose/命令与环境变量.md) · [网络与子网规划](../KnowledgeBase/Docker/Compose/网络与子网规划.md) · [构建镜像](../Dockerfile/README.md)
