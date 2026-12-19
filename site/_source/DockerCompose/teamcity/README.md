---
name: "TeamCity"
category: "开发与运维"
summary: "持续集成"
description: "搭建构建管理服务，连接构建代理后执行测试和打包任务。"
---

# TeamCity · 操作指南

首次启动后通过 Web 页面完成初始化，后续重启应复用原来的数据和日志目录。

**场景问题**　[服务器容器无法停止](ISSUES.md)

## [docker-compose-teamcity.yml](docker-compose-teamcity.yml)

| 服务 | 端口映射 |
| --- | --- |
| `teamcity` | `${WEB_PORT:-8111}:8111` |

```sh
docker compose -f docker-compose-teamcity.yml -p cicd config --quiet &&
docker compose -f docker-compose-teamcity.yml -p cicd up -d
docker compose -f docker-compose-teamcity.yml -p cicd ps
```

## 启动 teamcity

> 连接地址：http://localhost:8111

## 版本

`docker pull jetbrains/teamcity-server:2025.03`
TeamCity Professional 2025.03
Build 186049

## 密码

首次会进入页面进行设置

## 使用文档

https://example.invalid/omitted

## dockerHub

https://hub.docker.com/r/jetbrains/teamcity-server/

[返回容器目录](../README.md)
