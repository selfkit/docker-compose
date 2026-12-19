---
name: "Windows"
category: "开发与运维"
summary: "开发组件"
description: "为 Windows 上的开发和联调准备数据库、注册中心、网关等组件。"
variants:
  docker-compose-cloud.yml:
    name: "微服务开发环境"
    description: "组合数据库、缓存、服务注册与消息队列，供多个微服务联调。"
  docker-compose-dataease.yml:
    name: "DataEase 数据库"
    description: "为 DataEase 准备 MySQL 数据库，需另行接入应用。"
  docker-compose-dinky.yml:
    name: "Dinky 控制台"
    description: "使用 Dinky 管理和调试 Flink 任务，并为控制台提供数据库。"
  docker-compose-knife4j.yml:
    name: "Knife4j 接口文档"
    description: "在浏览器中查看并调试应用提供的 API。"
  docker-compose-logstash.yml:
    name: "Logstash 数据同步"
    description: "配置数据采集管道，将来源数据解析后写入目标系统。"
  docker-compose-nacos.yml:
    name: "Nacos 注册中心"
    description: "集中管理服务注册、发现和应用配置。"
  docker-compose-perter-basics-module.yml:
    name: "基础组件组合"
    description: "为项目联调准备 MySQL、Redis、MinIO 等基础服务。"
  docker-compose-shenyu.yml:
    name: "ShenYu 网关"
    description: "同时运行 API 网关和管理端，集中维护转发规则。"
---

# Windows 开发组件 · 操作指南

按项目选择基础组件、服务治理或数据同步入口。部分挂载依赖 Windows 宿主机路径。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[Nacos 端口冲突](docker-compose-cloud.ISSUES.md) · [缺少 Nacos 环境文件](docker-compose-perter-basics-module.ISSUES.md)

## [docker-compose-cloud.yml](docker-compose-cloud.yml)

| 服务 | 端口映射 |
| --- | --- |
| `cloud_elasticsearch` | `9201:9200`、`9301:9300` |
| `cloud_mysql` | `3316:3306` |
| `cloud_redis` | `6378:6379` |
| `cloud_nacos` | `8849:8848`、`9849:9848`、`9849:9849`、`9556:9555` |
| `cloud_rmservice` | `9876:9876` |
| `cloud_rmbroker` | `10909:10909`、`10911:10911`、`10912:10912` |

**启动前需处理** [Nacos 端口冲突](docker-compose-cloud.ISSUES.md)。

```sh
docker compose -f docker-compose-cloud.yml -p peter-cloud config --quiet
```

## [docker-compose-dataease.yml](docker-compose-dataease.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql` | `3234:3306` |

```sh
docker compose -f docker-compose-dataease.yml -p dataease config --quiet &&
docker compose -f docker-compose-dataease.yml -p dataease up -d
docker compose -f docker-compose-dataease.yml -p dataease ps
```

## [docker-compose-dinky.yml](docker-compose-dinky.yml)

| 服务 | 端口映射 |
| --- | --- |
| `dinkymysql` | `7001:3306` |
| `dinky` | `6002:8888`、`6003:8081` |

```sh
docker compose -f docker-compose-dinky.yml -p dinky config --quiet &&
docker compose -f docker-compose-dinky.yml -p dinky up -d
docker compose -f docker-compose-dinky.yml -p dinky ps
```

## [docker-compose-knife4j.yml](docker-compose-knife4j.yml)

| 服务 | 端口映射 |
| --- | --- |
| `knife4j` | `10000:10000` |

```sh
docker compose -f docker-compose-knife4j.yml -p swagger config --quiet &&
docker compose -f docker-compose-knife4j.yml -p swagger up -d
docker compose -f docker-compose-knife4j.yml -p swagger ps
```

## [docker-compose-logstash.yml](docker-compose-logstash.yml)

| 服务 | 端口映射 |
| --- | --- |
| `logstash` | `4560:4560` |

```sh
docker compose -f docker-compose-logstash.yml -p logstash config --quiet &&
docker compose -f docker-compose-logstash.yml -p logstash up -d
docker compose -f docker-compose-logstash.yml -p logstash ps
```

## [docker-compose-nacos.yml](docker-compose-nacos.yml)

| 服务 | 端口映射 |
| --- | --- |
| `nacos` | `8848:8848`、`9848:9848`、`9555:9555`、`9849:9849` |

```sh
docker compose -f docker-compose-nacos.yml -p nacos config --quiet &&
docker compose -f docker-compose-nacos.yml -p nacos up -d
docker compose -f docker-compose-nacos.yml -p nacos ps
```

## [docker-compose-perter-basics-module.yml](docker-compose-perter-basics-module.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql` | `3316:3306` |
| `redis` | `6378:6379` |
| `minio` | `9100:9001`、`9000:9000` |
| `xxl-job-admin` | `8500:8080` |
| `shenyu-admin` | `8501:9095` |
| `nacos` | `8502:8848`、`9848:9848`、`9555:9555` |

**启动前需处理** [缺少 Nacos 环境文件](docker-compose-perter-basics-module.ISSUES.md)。

```sh
docker compose -f docker-compose-perter-basics-module.yml -p perter_basics_module config --quiet
```

## [docker-compose-shenyu.yml](docker-compose-shenyu.yml)

| 服务 | 端口映射 |
| --- | --- |
| `shenyu-bootstrap` | `9195:9195` |
| `shenyu-admin` | `9095:9095` |

```sh
docker compose -f docker-compose-shenyu.yml -p gateway config --quiet &&
docker compose -f docker-compose-shenyu.yml -p gateway up -d
docker compose -f docker-compose-shenyu.yml -p gateway ps
```

## 入口选择

- **cloud** 用于联调 MySQL、Redis、Nacos、Elasticsearch 和 RocketMQ。检查 `cloud/rocketmq/broker/conf/broker.conf` 的 `namesrvAddr` 和 `brokerIP1`，并核对 MySQL 的宿主机配置路径。
- **perter-basics-module** 包含 MySQL、Redis、MinIO、XXL-JOB、ShenYu 和 Nacos。调度中心地址为 http://localhost:8500/job ，Nacos 地址为 http://localhost:8502/nacos/ ，MinIO 控制台地址为 http://localhost:9100/ 。数据库首次初始化时按文件名顺序执行 SQL，发生错误先查看 MySQL 日志。
- **dataease** 只启用了 MySQL。先核对 `/C/Users/docker-conf/dataease/mysql/my.cnf`，该入口不会启动 DataEase 页面。
- **dinky** 提供 Dinky 和 MySQL。插件目录为 `dinkly/plugins/`。原环境使用 Flink 1.16 依赖，只有能访问外部 JobManager 时才填写 `jobmanager:8081`。
- **knife4j**、**nacos** 和 **shenyu** 可分别用于接口文档、注册中心和网关联调。
- **logstash** 用于 JDBC 数据同步，先准备数据源驱动和目标集群。

## Logstash 从 Redshift 同步到 Elasticsearch

准备 `redshift-jdbc42-2.1.0.14.jar`（仓库未包含），配置 JDBC 输入与 Elasticsearch 输出。跟踪列类型 `tracking_column_type` 使用 `numeric` 或 `timestamp`。需要周期同步时指定 `schedule`。

（敏感参数已省略）

[返回容器目录](../README.md)
