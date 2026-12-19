---
name: "Gitness"
category: "开发与运维"
summary: "代码托管"
description: "搭建私有 Git 仓库，通过网页浏览代码或用 SSH 推送变更。"
---

# Gitness · 操作指南

（敏感参数已省略）

## [docker-compose-gitness.yml](docker-compose-gitness.yml)

| 服务 | 端口映射 |
| --- | --- |
| `harness` | `3000:3000`、`3022:3022` |

```sh
docker compose -f docker-compose-gitness.yml -p harness config --quiet &&
docker compose -f docker-compose-gitness.yml -p harness up -d
docker compose -f docker-compose-gitness.yml -p harness ps
```

## run

## 是什么

1. 名称：DevOps
2. 功能：代码管理,持续集成,持续交付

## gitness

> https://docs.gitness.com/overview

## 介绍

> https://cloud.tencent.com/developer/article/2422578

## 环境变量属性列表

https://docs.gitness.com/installation/settings

## 使用

1. 访问： http://localhost:3000
（敏感参数已省略）

### git clone 密码获取

（敏感参数已省略）

### git 推送说明

（敏感参数已省略）

## ps

1. 必须设置GITNESS_URL_BASE参数，要不然访问仓库会跳转到 localhost
> [用于生成所有 URL 的默认值](https://developer.harness.io/docs/open-source/installation/settings#gitness_url_base)

[返回容器目录](../README.md)
