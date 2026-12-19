---
name: "Milvus"
category: "数据存储"
summary: "向量检索"
description: "存储文本或图片的向量，按相似度检索内容，适合语义搜索。"
---

# Milvus 向量数据库 · 操作指南

检查 etcd、MinIO 和 Milvus 状态，再打开 Attu 管理界面。

## [docker-compose-milvus.yml](docker-compose-milvus.yml)

| 服务 | 端口映射 |
| --- | --- |
| `etcd` | 使用宿主机网络 |
| `minio` | `9001:9001`、`9000:9000` |
| `standalone` | `19530:19530`、`9091:9091` |
| `attu` | `3000:3000` |

```sh
docker compose -f docker-compose-milvus.yml -p milvus config --quiet &&
docker compose -f docker-compose-milvus.yml -p milvus up -d
docker compose -f docker-compose-milvus.yml -p milvus ps
```

## 启动 Milvus

> 连接地址：http://127.0.0.1:9091/webui/

## 文档

1. install https://milvus.io/docs/install_standalone-docker-compose.md#Install-Milvus
2. webui https://milvus.io/docs/zh/milvus-webui.md
3. 管理工具：https://milvus.io/docs/zh/quickstart_with_attu.md
4. dockerhub: https://hub.docker.com/r/milvusdb/milvus
（敏感参数已省略）
7. github: https://github.com/milvus-io/milvus
8. 安全： https://milvus.io/docs/zh/authenticate.md?tab=docker
（敏感参数已省略）

## 环境参数规则

milvus.yaml中的key以下划线加大写的方式写在docker.environment中，下面的例子

```yaml
mq:
  # Default value: "default"
  # Valid values: [default, pulsar, kafka, rocksmq, woodpecker]
  type: default # =  MQ_TYPE: woodpecker
```

## 验证用户访问

> - https://milvus.io/docs/zh/authenticate.md?tab=docker
（敏感参数已省略）

### 修改默认密码

1. 启用身份认证

```yaml
# milvus.yaml（公开版未附）
common:
  security:
    authorizationEnabled: false
```

（敏感参数已省略）

（敏感参数已省略）

```python
from pymilvus import MilvusClient

client = MilvusClient(
    uri='http://localhost:19530',
（敏感参数已省略）
)

（敏感参数已省略）
    user_name="root",
（敏感参数已省略）
)
```

（敏感参数已省略）
1. 浏览器访问 http://localhost:3000
（敏感参数已省略）

[返回容器目录](../README.md)
