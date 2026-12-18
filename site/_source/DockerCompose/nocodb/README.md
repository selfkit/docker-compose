# NocoDB · 操作指南

启动后通过 8122 端口访问仪表盘。YAML 中的服务名为 `nginx-ui`。

## [docker-compose-nocodb.yml](docker-compose-nocodb.yml)

| 服务 | 端口映射 |
| --- | --- |
| `nginx-ui` | `8122:8080` |

```sh
docker compose -f docker-compose-nocodb.yml -p nocodb config --quiet &&
docker compose -f docker-compose-nocodb.yml -p nocodb up -d
docker compose -f docker-compose-nocodb.yml -p nocodb ps
```

## 访问 NocoDB

1. 点击 http://localhost:8122/dashboard 打开仪表盘。

## 文档

1. [NocoBase 与 NocoDB：开源无代码（零代码）工具深度对比](https://www.nocobase.com/cn/blog/nocobase-vs-nocodb)
2. [github](https://github.com/nocodb/nocodb)
（敏感参数已省略）

[返回容器目录](../README.md)
