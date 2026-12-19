---
name: "Transfer Files"
category: "协作与工具"
summary: "文件传输"
description: "在不同设备之间分享和传输文件。"
variants:
  docker-compose-pairdrop.yml:
    name: "PairDrop 跨端分享"
    description: "在浏览器中选择另一台设备，直接分享文件。"
  docker-compose-transferfiles.yml:
    name: "Transfer Files"
    description: "提供网页文件传输入口，方便在多台设备之间交换文件。"
---

# 文件传输 · 操作指南

Transfer Files 与 PairDrop 都默认占用 3000 端口。PairDrop 仅绑定本机回环地址。

在本目录选择所需入口，分别执行对应命令。

## [docker-compose-pairdrop.yml](docker-compose-pairdrop.yml)

| 服务 | 端口映射 |
| --- | --- |
| `pairdrop` | `127.0.0.1:3000:3000` |

```sh
docker compose -f docker-compose-pairdrop.yml -p transferfiles config --quiet &&
docker compose -f docker-compose-pairdrop.yml -p transferfiles up -d
docker compose -f docker-compose-pairdrop.yml -p transferfiles ps
```

## [docker-compose-transferfiles.yml](docker-compose-transferfiles.yml)

| 服务 | 端口映射 |
| --- | --- |
| `transferfiles` | `${APP_PORT:-3000}:3000` |

```sh
docker compose -f docker-compose-transferfiles.yml -p transferfiles config --quiet &&
docker compose -f docker-compose-transferfiles.yml -p transferfiles up -d
docker compose -f docker-compose-transferfiles.yml -p transferfiles ps
```

## 跨平台传输文件

### transferfiles

#### 启动

连接地址：http://localhost:3000

#### 介绍

[开源跨平台文件传输工具](../../Dockerfile/transfer-files/README.md)

#### ps

注意vpn影响网络

### PairDrop (推荐)

> https://github.com/schlagmichdoch/pairdrop

#### 启动

（敏感参数已省略）

连接地址：http://localhost:3000

#### nginx配置

（敏感参数已省略）

```nginx
server {
    listen       80;

    expires epoch;

    location / {
        proxy_connect_timeout 300;
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Connection "upgrade";
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header X-Forwarded-for $remote_addr;
    }
}

server {
    listen       443 ssl http2;
    ssl_certificate /etc/ssl/certs/pairdrop-dev.crt;
    ssl_certificate_key /etc/ssl/certs/pairdrop-dev.key;

    expires epoch;

    location / {
        proxy_connect_timeout 300;
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Connection "upgrade";
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header X-Forwarded-for $remote_addr;
    }
}
```

[返回容器目录](../README.md)
