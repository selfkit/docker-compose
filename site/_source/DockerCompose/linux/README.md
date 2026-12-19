---
name: "Linux"
category: "开发与运维"
summary: "容器运维"
description: "管理容器或监控 Linux 主机。"
variants:
  docker-compose-portainer.yml:
    name: "Portainer 容器管理"
    description: "通过网页查看和管理已有容器，接入前先核对 Docker 引擎权限。"
  docker-compose-prometheus.yml:
    name: "Prometheus 监控"
    description: "用 Node Exporter 采集主机指标，再由 Prometheus 存储和查询。"
---

# Linux 容器管理与监控 · 操作指南

Portainer 用于管理容器，Prometheus 和 Node Exporter 用于采集与查询指标。可以分别启动。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[Prometheus 提示 permission denied](docker-compose-prometheus.ISSUES.md)

## [docker-compose-portainer.yml](docker-compose-portainer.yml)

| 服务 | 端口映射 |
| --- | --- |
| `portainer` | `8400:9000` |

```sh
docker compose -f docker-compose-portainer.yml -p portainer config --quiet &&
docker compose -f docker-compose-portainer.yml -p portainer up -d
docker compose -f docker-compose-portainer.yml -p portainer ps
```

## [docker-compose-prometheus.yml](docker-compose-prometheus.yml)

| 服务 | 端口映射 |
| --- | --- |
| `node-exporter` | `8402:9100` |
| `prometheus` | `8403:9090` |

```sh
docker compose -f docker-compose-prometheus.yml -p prometheus config --quiet &&
docker compose -f docker-compose-prometheus.yml -p prometheus up -d
docker compose -f docker-compose-prometheus.yml -p prometheus ps
```

## Portainer

打开 http://localhost:8400/ 完成初始化。先核对 Docker Socket 的挂载与访问权限。

## Prometheus 与 Node Exporter

访问 http://localhost:8403/ 查看抓取目标。Node Exporter 通过 8402 端口提供主机指标。`prometheus/prometheus.yml` 定义采集项，`prometheus/config.yml` 配置 Web 认证，数据写入 `prometheus/prometheus_data/`。

### 生成认证密码哈希

```python
# 加密方式
## https://prometheus.io/docs/guides/basic-auth/

（敏感参数已省略）
# python3 gen-pass.py

import getpass
import bcrypt

（敏感参数已省略）


```

[返回容器目录](../README.md)
