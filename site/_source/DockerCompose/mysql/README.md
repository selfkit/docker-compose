---
name: "MySQL"
category: "数据存储"
summary: "关系数据库"
description: "为应用提供关系型数据库，支持挂载初始化 SQL、自定义配置和持久化数据。"
---

# MySQL · 操作指南

启动前核对 `conf/my.cnf`、数据目录和初始化 SQL。已有数据时先确认绑定挂载指向原目录。

**场景问题**　[配置未生效与日志权限](ISSUES.md)

[Windows 下 my.cnf 因 world-writable 被忽略](../../KnowledgeBase/实战手册/现场排障/Windows开发环境.md)

## [docker-compose-mysql.yml](docker-compose-mysql.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql` | `${MYSQL_PORT:-3316}:3306` |

```sh
docker compose -f docker-compose-mysql.yml -p mysql config --quiet &&
docker compose -f docker-compose-mysql.yml -p mysql up -d
docker compose -f docker-compose-mysql.yml -p mysql ps
```

## 使用前的准备

确认 `./logs` 可写。数据、配置和初始脚本分别位于 `./data`、`./conf` 和 `./init`。

## 启动mysql

- 端口：3316
- 连接地址：`localhost:3316`
（敏感参数已省略）

## 初始化sql

> 映射`docker-entrypoint-initdb.d`  e.g `- ./init:/docker-entrypoint-initdb.d/`
> init文件夹中可以放置多个sql文件，根据名字排序执行
> 所有sql只要一处报错就会导致整个初始化工作被中断

## 主从配置

https://example.invalid/omitted

## 容器说明

[mysql 属性配置列表](https://hub.docker.com/_/mysql)

[返回容器目录](../README.md)
