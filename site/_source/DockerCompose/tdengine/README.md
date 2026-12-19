---
name: "TDengine"
category: "数据存储"
summary: "时序数据库"
description: "存储和分析传感器、设备及监控系统产生的时序数据。"
---

# TDengine · 操作指南

按客户端协议核对端口和数据目录。该配置把服务命名为 `teamcity`。

## [docker-compose-tdengine.yml](docker-compose-tdengine.yml)

| 服务 | 端口映射 |
| --- | --- |
| `teamcity` | `6030:6030`、`6041:6041`、`6043:6043`、`6060:6060`、`6044-6049:6044-6049`、`6044-6045:6044-6045/udp` |

```sh
docker compose -f docker-compose-tdengine.yml -p tdengine config --quiet &&
docker compose -f docker-compose-tdengine.yml -p tdengine up -d
docker compose -f docker-compose-tdengine.yml -p tdengine ps
```

## 启动 tdengine

> 连接地址：http://localhost:6060
（敏感参数已省略）

## 端口说明

| 端口            | 协议      | 所属组件                  | 用途说明                                         | 是否必须    |
|---------------| ------- | --------------------- | -------------------------------------------- | ------- |
| **6030**      | TCP     | taosd（服务端）            | 客户端/驱动原生连接（CLI、JDBC、C/Python 等）              | ✅ 必须    |
| **6041**      | TCP     | taosAdapter           | RESTful / WebSocket 接口（供 Grafana、BI、HTTP 写入） | 常用，强烈开放 |
| **6042**      | HTTP    | TDengine IDMP Web 控制台 | 仅企业版 IDMP 图形界面需要                             | 可选      |
| **6043-6049** | TCP+UDP | taosAdapter 插件        | 接收 Prometheus/OpenTSDB/Telegraf 等第三方协议       | 按需      |
| **6035**      | TCP     | 集群数据节点                | 多节点内部通信                                      | 集群必开    |
| **6020**      | TCP     | 集群仲裁                  | 选举/心跳端口                                      | 集群必开    |
| **10010**     | TCP     | taosKeeper            | 监控指标导出（Prometheus pull）                      | 可选      |
| **6060**      | TCP     | taosExplorer            |  Web 图形管理界面                       | 可选      |

## 放行端口

> 永久放行客户端和 REST 接口 - 6030 jdbc用的 / 6041 websocket 不想安lib就用这个
firewall-cmd --zone=public --add-port=6030/tcp --permanent
firewall-cmd --zone=public --add-port=6041/tcp --permanent
firewall-cmd --zone=public --add-port=6060/tcp --permanent
firewall-cmd --reload

## centos7 中的docker 配置 `/etc/docker/daemon.json`

```json
{
"registry-mirrors" : [
    "https://dockerproxy.1panel.live",
    "https://docker.1panel.live",
    "https://docker.1panelproxy.com",
    "https://proxy.1panel.live"
  ],
  "log-driver":"json-file",
  "log-opts": {"max-size":"500m", "max-file":"3"},
  "iptables": false
}
```

```shell
systemctl daemon-reload
systemctl restart docker
```

## 相关文档

1. [没啥用，跳过注册](https://docs.taosdata.com/reference/components/explorer/#%E6%B3%A8%E5%86%8C%E7%99%BB%E5%BD%95)
2. https://github.com/taosdata/TDengine/issues/33038 我还没试

```shell
echo 'export EXPLORER_SKIP_REGISTER=true' >> ~/.bashrc
source ~/.bashrc
```

1. [创建数据库](https://docs.taosdata.com/basic/model/#%E5%88%9B%E5%BB%BA%E6%95%B0%E6%8D%AE%E5%BA%93)
2. 论坛：https://ask.taosdata.com/t/docker-http-localhost-6060-login/416/3
3. 文档：https://docs.taosdata.com/
4. spring boot 示例：https://github.com/taosdata/TDengine/tree/docs-cloud/docs/examples/java/spring
5. JDBC 驱动: https://docs.taosdata.com/reference/connector/java/#url-%E8%A7%84%E8%8C%83
6. taoc文件下载：https://www.taosdata.com/download-center?product=TDengine+TSDB-OSS+Client&version=192.0.2.6&platform=Linux-Generic&architecture=x64

[返回容器目录](../README.md)
