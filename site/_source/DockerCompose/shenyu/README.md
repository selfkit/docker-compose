---
name: "ShenYu"
category: "网络与网关"
summary: "API 网关"
description: "用管理端统一配置路由，把外部 API 请求转发给内部服务。"
---

# Apache ShenYu · 操作指南

先选定数据库并完成初始化，再验证管理端和网关。

**场景问题**　[管理端跳转到错误地址](ISSUES.md)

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

## shenyu

### 数据库修改

#### 方式1

（敏感参数已省略）
修改配置

```yaml
spring:
  profiles:
    active: mysql
```

（敏感参数已省略）

#### 方式2

[docker-compose-shenyu.yml](docker-compose-shenyu.yml)

```yaml
- DATABASE_URL=192.0.2.72:3306
- DATABASE_UNM=root
（敏感参数已省略）
- CONFIG_ENV=mysql
```

### 数据结构初始化

（敏感参数已省略）

### 组件说明

- shenyu-Admin: 管理平台
- shenyu-Bootstrap: 网关（核心）

### 控制台

> 端口：9095
> 访问：http://127.0.0.1:9095
（敏感参数已省略）
>

## 文档

- [Quick Start(docker)](https://shenyu.apache.org/zh/docs/index)
（敏感参数已省略）
- [部署文档](https://shenyu.apache.org/docs/deployment/deployment-docker-compose/)

## 备注

1. 文档构建之时 latest = 192.0.2.2

[返回容器目录](../README.md)
