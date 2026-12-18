# Omniscient 网关 · 操作指南

核对网关配置和应用地址后，从宿主机 3000 端口验证服务。

**场景问题**　[无法创建 servers.db](ISSUES.md)

## [docker-compose-omniscient.yml](docker-compose-omniscient.yml)

| 服务 | 端口映射 |
| --- | --- |
| `omniscient-gateway` | `3000:3000` |

```sh
docker compose -f docker-compose-omniscient.yml -p ops config --quiet &&
docker compose -f docker-compose-omniscient.yml -p ops up -d
docker compose -f docker-compose-omniscient.yml -p ops ps
```

## 我的Java项目管理网关

https://hub.docker.com/r/tannnn/omniscient-gateway

## 启动 omniscient

> 访问地址：http://localhost:3000

## 配置

1. 数据文件
容器中路径`/app/data/servers.db`
2. 端口是3000

[返回容器目录](../README.md)
