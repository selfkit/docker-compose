---
name: "Chatchat"
category: "AI 与推理"
summary: "本地问答"
description: "把知识库问答应用接入本地 Xinference 模型服务。"
---

# Langchain-Chatchat · 操作指南

Chatchat 和 Xinference 使用宿主机网络。先检查模型目录并确认宿主机支持该网络模式。

## [docker-compose-chatchat.yaml](docker-compose-chatchat.yaml)

| 服务 | 端口映射 |
| --- | --- |
| `xinference` | 使用宿主机网络 |
| `chatchat` | 使用宿主机网络 |

```sh
docker compose -f docker-compose-chatchat.yaml -p chatchat config --quiet &&
docker compose -f docker-compose-chatchat.yaml -p chatchat up -d
docker compose -f docker-compose-chatchat.yaml -p chatchat ps
```

## docker部署指引

（敏感参数已省略）

## 使用参考

https://example.invalid/omitted

## Docker Compose 源文件

https://github.com/chatchat-space/Langchain-Chatchat/blob/master/docker/docker-compose.yaml

[返回容器目录](../README.md)
