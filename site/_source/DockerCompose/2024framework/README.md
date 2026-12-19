---
name: "2024 开发框架"
category: "开发与运维"
summary: "开发环境"
description: "把 MySQL、ZooKeeper、Nacos 与 Apollo 放进同一套开发环境。"
---

# 2024 开发框架 · 操作指南

同一入口管理 MySQL、ZooKeeper、Nacos 和 Apollo。首次启动先核对数据库初始化目录和中间件端口。

## [docker-compose-2024.yml](docker-compose-2024.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql_2024` | `20241:3306` |
| `zookeeper_2024` | `20242:2181` |
| `zookeeperwebui_2024` | `20243:8080` |
| `nacos_2024` | `8848:8848`、`9848:9848` |
| `apollo-quick-start` | `8080:8080`、`8070:8070`、`8090:8090` |

```sh
docker compose -f docker-compose-2024.yml -p 2024 config --quiet &&
docker compose -f docker-compose-2024.yml -p 2024 up -d
docker compose -f docker-compose-2024.yml -p 2024 ps
```

[返回容器目录](../README.md)
