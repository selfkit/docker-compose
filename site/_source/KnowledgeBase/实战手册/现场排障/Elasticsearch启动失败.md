# Elasticsearch 启动失败，先分清要改哪一层

仓库有两套环境。以下命令以 [8.11.1 单机](../../../DockerCompose/elasticsearch/docker-compose-elasticsearch.yml)为例。遇到 [7.16.2 多节点](../../../DockerCompose/elasticsearch/docker-compose-elasticsearch-share.yml)的 `undefined service`，先解决 [Compose 依赖](../编排与网络/依赖与端口冲突.md)，此时可能还没启动 JVM。

## 先找第一项失败的检查

```sh
c=elasticsearch
docker logs --timestamps --tail 250 "$c" 2>&1
docker inspect -f 'exit={{.State.ExitCode}} oom={{.State.OOMKilled}} memory={{.HostConfig.Memory}} limits={{json .HostConfig.Ulimits}}' "$c"
docker inspect -f '{{range .Mounts}}{{println .Source "->" .Destination "rw=" .RW}}{{end}}' "$c"
```

遇到 `bootstrap checks failed`，继续读紧跟着的每一项。一个问题处理后仍可能有第二项。下面三个错误的数字和路径来自[原始现场](../../../DockerCompose/elasticsearch/docker-compose-elasticsearch.ISSUES.md)，用于辨认错误类型。

## 1. 打不开 logs/gc.log

`Error opening log file 'logs/gc.log'` 出现在 JVM 初始化日志这一层。对照 `/usr/share/elasticsearch/logs` 的 Source、挂载读写模式和父目录权限。本例主机路径是 `./logs`，集群另有 `./share/node1logs` 和 `./share/node2logs`。

Elastic 8.11 官方镜像默认用户为 `1000:0`。核实当前镜像和实际用户后，只调整所需数据、日志目录的权限。若改的是宿主机上的 `jvm.options`，先用挂载清单证明那个文件确实传入容器。单机示例还设置了 `ES_JAVA_OPTS`。详见 [Elastic 8.11 容器部署说明](https://www.elastic.co/guide/en/elasticsearch/reference/8.11/docker.html)。

## 2. vm.max_map_count 过低

```text
max virtual memory areas vm.max_map_count [65530] is too low, increase to at least [262144]
```

这是内核参数。在实际运行引擎的 Linux 主机执行 `sysctl vm.max_map_count`。Docker Desktop 的引擎运行在 Linux 虚拟环境里，查 Mac 宿主系统的同名参数无法验证它。

原例要求至少 262144。仅当当前值更小且符合所用版本和主机变更要求时，可由管理员在 Linux 引擎主机做临时验证。

```sh
sudo sysctl -w vm.max_map_count=262144
sysctl vm.max_map_count
```

改动对该内核上的其他进程也有效。已有更高值时保留原值。验证通过后按所在系统的 sysctl 管理方式持久化，重启维护后复核。升级时以实际版本的[生产部署要求](https://www.elastic.co/docs/deploy-manage/deploy/self-managed/install-elasticsearch-docker-prod)为准。

## 3. 文件描述符不足

```text
max file descriptors [4096] for elasticsearch process is too low, increase to at least [65535]
```

先看上面 inspect 输出里的 `Ulimits`。若容器还在运行，可以在容器内直接读 Java 进程的有效限制。

```sh
docker exec "$c" sh -c 'for p in /proc/[0-9]*; do
  if [ "$(cat "$p/comm" 2>/dev/null)" = java ]; then
    echo "$p"; grep "Max open files" "$p/limits"
  fi
done'
```

宿主机当前 Shell 的 `ulimit -n` 只能说明该 Shell 的限制。针对原例可在对应服务的 `ulimits` 下合并以下设置，已有的 `memlock` 等项目要保留。

```yaml
services:
  elasticsearch:
    ulimits:
      nofile:
        soft: 65536
        hard: 65536
```

## 复测顺序

在本地副本校验配置，确认数据持久化和备份后，在维护窗口重建受影响的服务。检查新的 JVM 日志、上面的进程限制以及实际查询。如果看到 `137` 或 `OOMKilled`，转到[退出码排查](退出码与重启.md)，继续增加文件描述符无法解决内存压力。

若能使用已授权的 Kibana Dev Tools，可以查询下面两个只读接口，核对实际节点名、堆上限、文件描述符和未分配分片情况。单节点出现黄色状态时先看未分配的是主分片还是副本，再判断业务影响。

```text
GET /_nodes/stats/process,jvm?filter_path=nodes.*.name,nodes.*.process.max_file_descriptors,nodes.*.jvm.mem.heap_max_in_bytes
GET /_cat/shards?v&h=index,shard,prirep,state,unassigned.reason
```

[返回故障速查](../故障速查.md)
