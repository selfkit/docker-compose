---
name: "RocketMQ"
category: "自动化与消息"
summary: "消息队列"
description: "把订单、通知等事件交给下游异步处理，降低服务之间的耦合。"
---

# Apache RocketMQ · 操作指南

先核对 `conf/broker.conf` 中的地址，再检查 NameServer、Broker 和 Proxy 的状态。

**场景问题**　[Spring Boot 3 启动失败](ISSUES.md)

## [docker-compose-rocketmq.yml](docker-compose-rocketmq.yml)

| 服务 | 端口映射 |
| --- | --- |
| `namesrv` | `9876:9876` |
| `broker` | `10909:10909`、`10911:10911`、`10912:10912` |
| `proxy` | `8080:8080`、`8081:8081` |

```sh
docker compose -f docker-compose-rocketmq.yml -p rocketmq config --quiet &&
docker compose -f docker-compose-rocketmq.yml -p rocketmq up -d
docker compose -f docker-compose-rocketmq.yml -p rocketmq ps
```

## Docker Compose 部署 RocketMQ

（敏感参数已省略）

## 控制台

当前入口没有发布 8098 端口，使用独立控制台时请核对控制台地址。

## Spring 客户端接入

#### maven

```xml
<!-- https://github.com/apache/rocketmq-spring -->
<dependency>
    <groupId>org.apache.rocketmq</groupId>
    <artifactId>rocketmq-spring-boot-starter</artifactId>
    <version>${RELEASE.VERSION}</version>
</dependency>
```

#### properties

```properties
rocketmq.name-server=localhost:9876
# When set rocketmq.pull-consumer.group and rocketmq.pull-consumer.topic, rocketmqTemplate will start lite pull consumer
# If you do not want to use lite pull consumer, please do not set rocketmq.pull-consumer.group and rocketmq.pull-consumer.topic
rocketmq.pull-consumer.group=my-group1
rocketmq.pull-consumer.topic=test
```

[返回容器目录](../README.md)
