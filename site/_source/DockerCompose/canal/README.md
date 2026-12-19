---
name: "Canal"
category: "数据处理"
summary: "数据同步"
description: "订阅 MySQL 的变更日志，为下游系统提供增量数据。"
---

# Canal 数据同步 · 操作指南

用于 MySQL 数据同步。YAML 中的服务名是 `node-red`，查询服务日志时沿用这个名称。

## [docker-compose-canal.yml](docker-compose-canal.yml)

| 服务 | 端口映射 |
| --- | --- |
| `node-red` | `11110:11110`、`11111:11111`、`11112:11112`、`9100:9100` |

```sh
docker compose -f docker-compose-canal.yml -p canal config --quiet &&
docker compose -f docker-compose-canal.yml -p canal up -d
docker compose -f docker-compose-canal.yml -p canal ps
```

## canal

1. [仓库](https://github.com/alibaba/canal)

## 主要说明

mysql数据同步

[返回容器目录](../README.md)
