---
name: "Flink"
category: "数据处理"
summary: "流式计算"
description: "运行实时计算任务，通过 Dinky 编写、提交和管理 Flink 作业。"
---

# Flink 与 Dinky · 操作指南

将 Flink 任务管理与 Dinky 控制台一起部署。先核对插件、依赖库及数据库目录。

## [docker-compose-flink.yml](docker-compose-flink.yml)

| 服务 | 端口映射 |
| --- | --- |
| `jobmanager` | `6001:8081` |
| `taskmanager` | 使用宿主机网络 |
| `sql-client` | 使用宿主机网络 |
| `dinkymysql` | `7001:3306` |
| `dinky` | `6002:8888`、`6003:8081` |

```sh
docker compose -f docker-compose-flink.yml -p flink config --quiet &&
docker compose -f docker-compose-flink.yml -p flink up -d
docker compose -f docker-compose-flink.yml -p flink ps
```

## flink

> https://nightlies.apache.org/flink/flink-docs-release-1.16/

Apache Flink 是一个在有界数据流和无界数据流上进行有状态计算分布式处理引擎和框架

## 启动flink

（敏感参数已省略）

## 文档

https://example.invalid/omitted

[返回容器目录](../README.md)
