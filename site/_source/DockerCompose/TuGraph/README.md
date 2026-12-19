---
name: "TuGraph"
category: "数据存储"
summary: "图数据库"
description: "用节点和边保存实体关系，适合分析用户、设备之间的关联。"
---

# TuGraph 图数据库 · 操作指南

使用浏览器查看图数据，应用程序可按协议选择 Bolt 或 RPC 端口。

## [docker-compose-tugraph.yml](docker-compose-tugraph.yml)

| 服务 | 端口映射 |
| --- | --- |
| `tugraph` | `8000:8000`、`7070:7070`、`7687:7687`、`9090:9090` |

```sh
docker compose -f docker-compose-tugraph.yml -p tugraph config --quiet &&
docker compose -f docker-compose-tugraph.yml -p tugraph up -d
docker compose -f docker-compose-tugraph.yml -p tugraph ps
```

## 应用说明

分布式图数据库

## 启动 TuGraph

> 访问地址：http://localhost:8000
（敏感参数已省略）

## 文档

（敏感参数已省略）

## 端口说明

- 8000是默认的http端口，访问tugraph-db-browser使用（建议。
- 7070是默认的http端口，访问legacy tugraph-web访问使用（不在维护。
- 7687是bolt端口，bolt client访问使用。
- 9090是默认的rpc端口，rpc client访问使用。

## 目录说明

- /var/lib/lgraph/data是容器内的默认数据目录，/var/log/lgraph_log是容器内的默认日志目录
（敏感参数已省略）

[返回容器目录](../README.md)
