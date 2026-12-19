---
name: "Excalidraw"
category: "协作与工具"
summary: "协作白板"
description: "在浏览器里画系统架构图、流程图和手绘草图。"
---

# Excalidraw 白板 · 操作指南

通过宿主机 5000 端口打开白板。配置中的服务名为 `mysql`。

## [docker-compose-excalidraw.yml](docker-compose-excalidraw.yml)

| 服务 | 端口映射 |
| --- | --- |
| `mysql` | `5000:80` |

```sh
docker compose -f docker-compose-excalidraw.yml -p excalidraw config --quiet &&
docker compose -f docker-compose-excalidraw.yml -p excalidraw up -d
docker compose -f docker-compose-excalidraw.yml -p excalidraw ps
```

## 应用说明

绘制手绘风格图标的虚拟白板

## 容器

https://hub.docker.com/r/excalidraw/excalidraw/tags

## 官方docker-compose

（敏感参数已省略）

## 启动 excalidraw

> 访问地址：http://localhost:5000

## nginx 参考配置

```nginx
location / {
      proxy_set_header Host $host:$server_port;
      proxy_set_header  X-Real-IP $remote_addr;
      proxy_set_header x-forwarded-for $remote_addr;
      proxy_pass http://127.0.0.1:3000;
   }

  location ~ .*\.(gif|jpg|jpeg|png|bmp|swf|flv|mp4|ico)$ {
     expires 30d;
     access_log off;
     proxy_pass http://127.0.0.1:3000;
  }
  location ~ .*\.(js|css)?$ {
     expires 7d;
     access_log off;
     proxy_pass http://127.0.0.1:3000;
  }

```

[返回容器目录](../README.md)
