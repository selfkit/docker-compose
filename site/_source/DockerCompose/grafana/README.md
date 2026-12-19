---
name: "Grafana"
category: "开发与运维"
summary: "监控看板"
description: "将数据源中的指标组织成仪表盘，观察服务负载和异常趋势。"
---

# Grafana · 操作指南

先通过 8401 端口验证仪表盘，再按需配置反向代理。

**场景问题**　[Grafana 数据目录不可写](ISSUES.md)

## [docker-compose-grafana.yml](docker-compose-grafana.yml)

| 服务 | 端口映射 |
| --- | --- |
| `grafana` | `8401:3000` |

```sh
docker compose -f docker-compose-grafana.yml -p grafana config --quiet &&
docker compose -f docker-compose-grafana.yml -p grafana up -d
docker compose -f docker-compose-grafana.yml -p grafana ps
```

## grafana

- 端口：8401
- 访问地址：http://localhost:8401
（敏感参数已省略）

### nginx配置

> 参考 https://example.invalid/omitted
> 需要改的 grafana.ini 我已经改了直接用（升级版本的时候可能要注意

```nginx
# this is required to proxy Grafana Live WebSocket connections.
map $http_upgrade $connection_upgrade {
  default upgrade;
  '' close;
}

upstream grafana {
  server localhost:3000;
}

server {
  listen 80;
（敏感参数已省略）
  index index.html index.htm;

  location /grafana/ {
    rewrite  ^/grafana/(.*)  /$1 break;
    proxy_set_header Host $http_host;
    proxy_pass http://grafana;
  }

  # Proxy Grafana Live WebSocket connections.
  location /grafana/api/live/ {
    rewrite  ^/grafana/(.*)  /$1 break;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection $connection_upgrade;
    proxy_set_header Host $http_host;
    proxy_pass http://grafana;
  }
}
```

[返回容器目录](../README.md)
