---
name: "Xinference"
category: "AI 与推理"
summary: "模型服务"
description: "在本机部署模型推理接口，让其他应用通过 API 调用模型。"
---

# Xinference · 操作指南

当前配置申请 NVIDIA GPU，并把本地 `xinference/` 挂载到容器内的 `/root/.xinference`。

## [docker-compose-xinference.yaml](docker-compose-xinference.yaml)

| 服务 | 端口映射 |
| --- | --- |
| `xinference` | `9997:9997` |

```sh
docker compose -f docker-compose-xinference.yaml -p gpt config --quiet &&
docker compose -f docker-compose-xinference.yaml -p gpt up -d
docker compose -f docker-compose-xinference.yaml -p gpt ps
```

## 验证模型服务

在浏览器打开 http://localhost:9997/ ，检查模型列表。首次部署需要按实际资源选择并加载模型。若列表为空，先确认当前使用的是预期的挂载目录。

```sh
curl http://localhost:9997/v1/models
```

[与 FastGPT 集成](https://doc.fastgpt.in/docs/development/custom-models/xinference/)

[返回容器目录](../README.md)
