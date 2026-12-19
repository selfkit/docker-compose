---
name: "Doris"
category: "数据存储"
summary: "分析型数据库"
description: "部署分析型数据库，用 SQL 对大量记录做聚合和报表查询。"
---

# Apache Doris · 操作指南

先检查 FE、BE 两个服务，再通过 MySQL 协议或 Web 界面验证集群。

## [docker-compose-doris.yaml](docker-compose-doris.yaml)

| 服务 | 端口映射 |
| --- | --- |
| `doris-fe` | `8030:8030`、`9030:9030` |
| `doris-be` | `8040:8040` |

```sh
docker compose -f docker-compose-doris.yaml -p doris config --quiet &&
docker compose -f docker-compose-doris.yaml -p doris up -d
docker compose -f docker-compose-doris.yaml -p doris ps
```

## 源文件

（敏感参数已省略）

## environment

> https://doris.apache.org/zh-CN/docs/install/cluster-deployment/run-docker-cluster#docker-compose

- FE_SERVERS 接口规则为：`FE_NAME:FE_HOST:FE_EDIT_LOG_PORT[,FE_NAME:FE_HOST:FE_EDIT_LOG_PORT]`

- FE_ID 接口规则为：1-9 的整数，其中 1 号 FE 为 Master 节点。

- BE_ADDR 接口规则为：BE_HOST:BE_HEARTBEAT_SERVICE_PORT

- NODE_ROLE 接口规则为：computation 或为空，其中为空或为其他值时表示节点类型为 mix 类型

- BROKER_ADDR 接口规则为：BROKER_HOST:BROKER_IPC_PORT

## 端口规划

> [Doris 各个实例直接通过网络进行通讯，其正常运行需要网络环境提供以下的端口。管理员可以根据实际环境自行调整 Doris 的端口](https://doris.apache.org/zh-CN/docs/install/cluster-deployment/standard-deployment?_highlight=%E7%AB%AF%E5%8F%A3&_highlight=%E8%A7%84%E5%88%92#%E7%AB%AF%E5%8F%A3%E8%A7%84%E5%88%92)

| 实例名称 | 端口名称               | 默认端口 | 通信方向                    | 说明                                                   |
| -------- | ---------------------- | -------- | --------------------------- | ------------------------------------------------------ |
| BE       | be_port                | 9060     | FE --> BE                   | BE 上 thrift server 的端口，用于接收来自 FE 的请求     |
| BE       | webserver_port         | 8040     | BE <--> BE                  | BE 上的 http server 的端口                             |
| BE       | heartbeat_service_port | 9050     | FE --> BE                   | BE 上心跳服务端口（thrift），用于接收来自 FE 的心跳    |
| BE       | brpc_port              | 8060     | FE <--> BEBE <--> BE        | BE 上的 brpc 端口，用于 BE 之间通讯                    |
| FE       | http_port              | 8030     | FE <--> FEClient <--> FE    | FE 上的 http server 端口                               |
| FE       | rpc_port               | 9020     | BE --> FEFE <--> FE         | FE 上的 thrift server 端口，每个 fe 的配置需要保持一致 |
| FE       | query_port             | 9030     | Client <--> FE              | FE 上的 MySQL server 端口                              |
| FE       | edit_log_port          | 9010     | FE <--> FE                  | FE 上的 bdbje 之间通信用的端口                         |
| Broker   | broker_ipc_port        | 8000     | FE --> Broker BE --> Broker | Broker 上的 thrift server，用于接收请求                |

## 连接验证

### 使用 MySQL 客户端连接 Doris 集群

> fe_query_port def 9030

（敏感参数已省略）

### WEB UI

> fe_port def 8030
1. 浏览器中输入 http://fe_ip:fe_port
2.  Web 控制台 username: root
（敏感参数已省略）

### 修改 root 密码

（敏感参数已省略）

（敏感参数已省略）

## 可视化工具

1. [SelectDB Studio](https://www.selectdb.com/studio-desktop#download-client)
> https://docs.selectdb.com/docs/studio/connect-to-studio/desktop/create-connection

[返回容器目录](../README.md)
