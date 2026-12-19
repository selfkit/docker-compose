---
name: "IoTDB"
category: "数据存储"
summary: "时序数据库"
description: "存储设备按时间连续上报的读数，按设备与时间范围查询。"
---

# Apache IoTDB · 操作指南

以单机模式运行时序数据库，客户端连接宿主机的 6667 端口。

## [docker-compose-iotdb-standalone.yml](docker-compose-iotdb-standalone.yml)

| 服务 | 端口映射 |
| --- | --- |
| `iotdb-service` | `6667:6667` |

```sh
docker compose -f docker-compose-iotdb-standalone.yml -p iotdb config --quiet &&
docker compose -f docker-compose-iotdb-standalone.yml -p iotdb up -d
docker compose -f docker-compose-iotdb-standalone.yml -p iotdb ps
```

## 启动

> 连接地址：http://127.0.0.1:6667

```properties
# IoTDB 服务地址（格式：IP:Port）
iotdb.session.url=127.0.0.1:6667
# IoTDB 用户名
iotdb.session.username=root
# IoTDB 用户密码
（敏感参数已省略）
# 指定连接的默认模式
iotdb.session.sql-dialect=table
# 指定连接的默认数据库
iotdb.session.database=wind
# 连接池最大连接数
iotdb.session.max-size=10
```

## 文档

> https://iotdb.apache.org/zh/UserGuide/latest-Table/Deployment-and-Maintenance/Docker-Deployment_apache.html#_2-2-%E5%88%9B%E5%BB%BAdocker-bridge%E7%BD%91%E7%BB%9C
datagrip连接：https://iotdb.apache.org/zh/UserGuide/latest-Table/Ecosystem-Integration/DataGrip.html
Java原生接口: https://iotdb.apache.org/zh/UserGuide/latest-Table/API/Programming-Java-Native-API_apache.html
springboot: https://iotdb.apache.org/zh/UserGuide/latest-Table/Ecosystem-Integration/Spring-Boot-Starter.html
> ps starter是springboot3的，使用springboot2则在启动程序类`Application.java`上加入`@Import({IoTDBSessionPool.class})`

## DataGrip

> https://iotdb.apache.org/zh/UserGuide/latest-Table/Ecosystem-Integration/DataGrip.html
- 连接地址 ：jdbc:iotdb//127.0.0.1:6667?sql_dialect=table
（敏感参数已省略）

[返回容器目录](../README.md)
