---
name: "导航页"
category: "协作与工具"
summary: "网址收藏与管理"
description: "集中管理常用网址和内部系统入口。"
variants:
  docker-compose-oasis.yml:
    name: "Oasis 导航页"
    description: "把常用系统入口和工具链接集中到个人导航页。"
  docker-compose-vam-nav.yml:
    name: "VAM Nav 导航页"
    description: "用 VAM Nav 分类管理常用网站和内部系统入口。"
---

# 导航页 · 操作指南

从 Oasis 和 VAM Nav 中选择一种导航页，按各自配置设置链接与环境变量。

在本目录选择所需入口，分别执行对应命令。

## [docker-compose-oasis.yml](docker-compose-oasis.yml)

| 服务 | 端口映射 |
| --- | --- |
| `oasis` | `1249:1249` |

```sh
docker compose -f docker-compose-oasis.yml -p navigation config --quiet &&
docker compose -f docker-compose-oasis.yml -p navigation up -d
docker compose -f docker-compose-oasis.yml -p navigation ps
```

## [docker-compose-vam-nav.yml](docker-compose-vam-nav.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql` | `6412:6412` |

```sh
docker compose -f docker-compose-vam-nav.yml -p navigation config --quiet &&
docker compose -f docker-compose-vam-nav.yml -p navigation up -d
docker compose -f docker-compose-vam-nav.yml -p navigation ps
```

## 应用说明

导航站点

## 启动 vam-nav

> 访问地址：http://localhost:6412
> 访问地址：http://localhost:6412/admin
（敏感参数已省略）

### ps

1. 功能不是很完善如果是java就好了

## oasis

> dockerhub: https://hub.docker.com/r/tannnn/oasis
> 我自己用java构建的导航系统
1. 应用首页: http://localhost:1249
2. API 文档: http://localhost:1249/doc.html

### env

| 环境变量 | 说明 | 默认值 | 示例 |
|---------|------|--------|------|
（敏感参数已省略）
| `OASIS_DEF_SITE_TITLE` | 网站标题 | `Oasis` | `我的导航` |
| `FILE_MAX_SIZE` | 单个文件上传大小限制 | `500MB` | `100MB` |
| `FILE_MAX_REQUEST` | 请求总大小限制    | `500MB` | `500MB`    |
（敏感参数已省略）
| `H2_CONSOLE_ENABLED` | h2控制台      | `true`  | `false`    |
（敏感参数已省略）

[返回容器目录](../README.md)
