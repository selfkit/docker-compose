---
name: "Redis"
category: "数据存储"
summary: "内存缓存"
description: "为应用提供内存缓存，保存会话和临时数据。"
variants:
  docker-compose-redis.yml:
    name: "单机版"
    description: "用一个 Redis 实例保存缓存、会话和临时数据，适合本地开发与功能联调。"
  docker-compose-redis-cluster.yml:
    name: "集群版"
    description: "用多个节点分摊数据，适合验证分片和客户端的集群连接行为。"
---

# Redis 单机与集群 · 操作指南

单机使用 `conf/redis.conf`。集群使用 `cluster/node1` 至 `node3` 下各自的配置，首次启动后还需要创建集群。

在本目录选择所需入口，分别执行对应命令。

[Windows 下端口可达性、集群公告地址与 RDB 同步失败](../../KnowledgeBase/实战手册/现场排障/Windows开发环境.md)

## [docker-compose-redis-cluster.yml](docker-compose-redis-cluster.yml)

| 服务 | 端口映射 |
| --- | --- |
| `redis-node-1` | `6000:6000`、`16000:16000` |
| `redis-node-2` | `6001:6001`、`16001:16001` |
| `redis-node-3` | `6002:6002`、`16002:16002` |

```sh
docker compose -f docker-compose-redis-cluster.yml -p redis config --quiet &&
docker compose -f docker-compose-redis-cluster.yml -p redis up -d
docker compose -f docker-compose-redis-cluster.yml -p redis ps
```

## [docker-compose-redis.yml](docker-compose-redis.yml)

| 服务 | 端口映射 |
| --- | --- |
| `redis` | `${REDIS_PORT:-6378}:6379` |

```sh
docker compose -f docker-compose-redis.yml -p redis config --quiet &&
docker compose -f docker-compose-redis.yml -p redis up -d
docker compose -f docker-compose-redis.yml -p redis ps
```

## 单机连接

> 端口：6378
> 连接地址：`localhost:6378`
（敏感参数已省略）

## 密码

（敏感参数已省略）

## 集群初始化

> 没有做主从切换，全都是主 `cluster-replicas 0`

### 主要配置

（敏感参数已省略）
3. appendonly yes
4. port
5. daemonize yes
6. cluster-enabled yes
7. cluster-require-full-coverage no (集群少数节点宕了也可以用)

### 启用集群

> --cluster-replicas n 表示为每个master创建N个slave节点（副本

1. 进入`node1`容器内 `docker exec -it redis-node-1 bash`
2. 执行命令
> 这里的ip要写物理机的ip

```shell
（敏感参数已省略）
>>> Performing hash slots allocation on 3 nodes...
Master[0] -> Slots 0 - 5460
Master[1] -> Slots 5461 - 10922
Master[2] -> Slots 10923 - 16383
（敏感参数已省略）
   slots:[0-5460] (5461 slots) master
（敏感参数已省略）
   slots:[5461-10922] (5462 slots) master
（敏感参数已省略）
   slots:[10923-16383] (5461 slots) master
Can I set the above configuration? (type 'yes' to accept): yes
>>> Nodes configuration updated
>>> Assign a different config epoch to each node
>>> Sending CLUSTER MEET messages to join the cluster
Waiting for the cluster to join
..
>>> Performing Cluster Check (using node 192.0.2.71:6000)
（敏感参数已省略）
   slots:[0-5460] (5461 slots) master
（敏感参数已省略）
   slots:[5461-10922] (5462 slots) master
（敏感参数已省略）
   slots:[10923-16383] (5461 slots) master
[OK] All nodes agree about slots configuration.
>>> Check for open slots...
>>> Check slots coverage...
[OK] All 16384 slots covered.

```

### 查看集群状态

（敏感参数已省略）

```shell
# 集群信息
cluster info
# 集群 节点 - 状态
cluster nodes
```

### 检查集群

（敏感参数已省略）

### 基础命令

1. 查看数据存在那个槽位`cluster keyslot keyname`
（敏感参数已省略）

### 添加从节点

> cluster-replicas
1. 将节点数量增加到6个，3主3从
2. 运行docker compose 文件
3. 启动集群的时候使用 `cluster-replicas 1 ` 为每个主创建一个从

```shell
（敏感参数已省略）
```

## 容器说明

[redis 属性配置列表](https://redis.io/docs/stack/get-started/install/docker/)

[返回容器目录](../README.md)
