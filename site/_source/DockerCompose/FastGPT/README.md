---
name: "FastGPT"
category: "AI 与推理"
summary: "知识库问答"
description: "搭建基于知识库的问答服务，连接模型接口、向量库和文档数据库。"
---

# FastGPT 与 pgvector · 操作指南

先检查数据库和模型服务是否就绪，再在 OneAPI 添加模型并从 FastGPT 验证调用。

**场景问题**　[数据库查询超时与 AVX 支持](ISSUES.md)

## [docker-compose-pgvector.yml](docker-compose-pgvector.yml)

| 服务 | 端口映射 |
| --- | --- |
| `fastgptpg` | `5432:5432` |
| `fastgptmongo` | `27017:27017` |
| `sandbox` | 使用宿主机网络 |
| `fastgpt` | `3000:3000` |
| `fastgptmysql` | `3406:3306` |
| `oneapi` | `3001:3000` |

```sh
docker compose -f docker-compose-pgvector.yml -p fastgpt config --quiet &&
docker compose -f docker-compose-pgvector.yml -p fastgpt up -d
docker compose -f docker-compose-pgvector.yml -p fastgpt ps
```

## 文档

https://doc.fastgpt.in/docs/development/docker/

## 访问服务

1. [打开 OneAPI 添加模型](https://doc.fastgpt.in/docs/development/docker/#4-%e6%89%93%e5%bc%80-oneapi-%e6%b7%bb%e5%8a%a0%e6%a8%a1%e5%9e%8b)
> http://127.0.0.1:3001
（敏感参数已省略）

2. [访问 FastGPT](https://doc.fastgpt.in/docs/development/docker/#5-%e8%ae%bf%e9%97%ae-fastgpt)
> http://127.0.0.1:3000
（敏感参数已省略）

## 模型

### 模型生效

1. 修改 FastGPT 配置文件`/projects/app/src/data/config.json`

2. 重启 FastGPT

```shell
docker compose -f docker-compose-pgvector.yml -p fastgpt restart fastgpt
```

### 本地

https://doc.fastgpt.in/docs/development/custom-models/

### api

> https://doc.fastgpt.in/docs/development/one-api/#%e6%8e%a5%e5%85%a5%e5%85%b6%e4%bb%96%e6%a8%a1%e5%9e%8b
（敏感参数已省略）
1. https://xinghuo.xfyun.cn/sparkapi
2. https://github.com/chatanywhere/GPT_API_free
> 代理 url：下面二选一
> > https://api.chatanywhere.tech
> > https://api.chatanywhere.com.cn

[返回容器目录](../README.md)
