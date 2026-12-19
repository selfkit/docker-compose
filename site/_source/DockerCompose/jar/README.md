---
name: "JAR"
category: "开发与运维"
summary: "运行 Java 应用"
description: "把已有的 JAR 包、依赖和配置挂入容器，直接运行 Java 后端。"
---

# Java 应用 · 操作指南

先准备应用 JAR、依赖与挂载目录，再启动服务。镜像制作见 [Java 镜像构建](../../Dockerfile/jar/README.md)。

**场景问题**　[应用日志为空](ISSUES.md)

## [docker-compose-jar.yml](docker-compose-jar.yml)

| 服务 | 端口映射 |
| --- | --- |
| `myjar` | `${APP_PORT:-9009}:9009` |

```sh
docker compose -f docker-compose-jar.yml -p java config --quiet &&
docker compose -f docker-compose-jar.yml -p java up -d
docker compose -f docker-compose-jar.yml -p java ps
```

## 启动必看

> https://example.invalid/omitted
1. 先将`jar`和`jar`的依赖导入到 `volumes` 映射的路径中去

## 镜像选择

> 镜像地址：https://hub.docker.com/r/tannnn/common-jar-image
> 镜像名： tannnn/common-jar-image

- 0.0.1 原始版（旧版）
  - `openjdk:8-jre-alpine`
- 0.0.2 缩小体积版（旧版）
  - `openjdk:8-jre-alpine`
- 0.0.2.1 处理前两个版本都有的问题（时区和字体）（原记录已验证）
  - openjdk:8-jre-alpine
  - linux/amd64 架构
- 0.0.2.1-arm （原记录已验证）
  - openjdk:8-jre-alpine
  - linux/arm64/v8 架构

## nginx 一般配置

```nginx
location /api {
    proxy_pass http://cmftapi:9003;
    proxy_set_header Host $host;
    proxy_http_version 1.1;
    proxy_set_header X-Forwarded-Host $server_name;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header REMOTE_ADDR $remote_addr;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

[返回容器目录](../README.md)
