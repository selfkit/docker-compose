# Windows 开发环境，先核对路径、端口和登录来源

旧记录混用了 CMD、Git Bash 与 Linux 容器中的命令。复现前先把三个路径写在同一行，例如宿主机 `E:\demo\html`、Git Bash 中的 `/e/demo/html`、容器内的 `/usr/share/nginx/html`。最终以容器的 `Mounts` 为准。

## 案例一：挂载后启动脚本消失

[Oracle 18c 原文](../../Docker/win10专业版使用Docker安装开发环境/各环境/Oracle18c.md)写明“经尝试windows上无法安装！！！”，还记录了下面的报错及不映射目录的尝试建议。

```text
/bin/sh: /opt/oracle/runOracle.sh: No such file or directory
```

**原记录没有给出 Windows 安装成功的结论。** 若再次排查，先核对镜像和标签，然后比较挂载前后的路径。空目录可能遮住镜像中的文件，这只是待验证的一种原因。可用 `docker inspect 容器名` 查看 Mounts，用同版本镜像创建一个不带业务挂载的临时容器作只读对照。不要让两个实例同时写同一份数据库目录。详见[绑定挂载的遮挡行为](https://docs.docker.com/engine/storage/bind-mounts/)。

[JDK 记录](../../Docker/win10专业版使用Docker安装开发环境/各环境/JDK.md)同样明确标记“失败版！！！”。如果目标是运行 Java 服务，另见[直接交付可执行 JAR](../安装与启动/运行前端与后端.md)。

## 案例二：MySQL 连不上和中文乱码

[MySQL 原文](../../Docker/win10专业版使用Docker安装开发环境/各环境/MySQL.md)中涉及三层问题。先从客户端拿到最早的错误。

1. **连接不到端口**　映射写成 `3307:3306` 时，Windows 客户端连接宿主机 3307，容器服务监听 3306。核对 `docker ps` 的实际输出。
2. **服务拒绝来源**　原报错为 `ERROR 1130: Host xxx.xxx.xxx.xxx is not allowed to connect to this MySQL server`。请求已到达数据库。让管理员按数据库实际看到的来源核对账号的 Host 匹配和所需库权限，避免为排查开放所有来源。
3. **已连接但中文乱码**　原文用 `show variables like "%char%";` 查看字符集，并试过 `set names utf8;` 或 `set names gbk;`。先记录客户端、连接和表的字符集，用一条已知中文样本比较不同客户端的读写结果。会话设置不能修复已经错误写入的数据。

## 案例三：端口被占用

在 CMD 中把 2375 换成实际端口，先确认匹配行的本地地址和 LISTENING 状态。第二条命令中的 146080 是[当时的 PID](../../Docker/win10专业版使用Docker安装开发环境/Window%20中杀死指定端口%20cmd%20命令行%20taskkill.md)，查询时换成本次查到的值。

```bat
netstat -aon | findstr ":2375"
tasklist /svc /FI "PID eq 146080"
```

若属于系统服务，先确认服务用途，再选择调整开发环境宿主端口或按服务流程停用。容器内部端口可以保持原值。

## Windows 挂载后 MySQL 忽略配置

在 PowerShell 中可写 `--mount "type=bind,src=E:\docker\local_data,dst=/docker_data"`。从 Git Bash 或管理面板启动时按实际路径转换结果核对 `Mounts`。见[盘符路径案例](https://www.yuque.com/tanning/mbquef/vde68c)。

出现 [World-writable config file is ignored](https://www.yuque.com/tanning/mbquef/evt8wo) 时，在容器内用 `ls -l /etc/mysql/my.cnf` 检查日志指向的文件。Windows 共享目录可能让它看起来对所有人可写。换用 Linux 文件系统中权限为 0644 的配置文件，或在自定义镜像中用 `COPY --chmod=0644` 放入该版本实际加载的配置目录，同时移除遮挡它的旧挂载。重建后检查警告是否消失，并用 `SHOW VARIABLES LIKE 'max_connections';` 核对所修改的参数。

## Redis 从外部连不上或切换失败

- [外部无法连接](https://www.yuque.com/tanning/mbquef/zrywir)时，先用 `docker port redis 6379` 查[单机示例](../../../DockerCompose/redis/docker-compose-redis.yml)发布端口，默认从宿主机访问 6378。集群另外核对 `CLUSTER NODES` 公告地址。示例首节点的 6000 供客户端使用，16000 是节点间总线端口，不需要暴露给公网。
- [主从切换日志](https://www.yuque.com/tanning/mbquef/mczhio)里出现 `Connecting to MASTER 127.0.0.1:6002` 和 `Connection refused` 时，先查副本实际连接的目标。独立容器内的回环地址指向自己。核对各节点公告地址和节点间连通性。
- 若已经收到快照才出现 `Failed trying to load the MASTER synchronization DB from disk`，核对 `CONFIG GET dir`、空间和运行用户权限。原记录取消挂载后曾成功，尚未确定原因。保留原数据，用隔离副本和新命名卷复测，确认 `INFO replication` 中 `master_link_status:up` 且同步完成。

## WSL 2 中 Elasticsearch 报 vm.max_map_count 过低

[Windows 案例](https://www.yuque.com/tanning/mbquef/iqy3m4)的实际值是 65530。在 PowerShell 先用 `wsl -l -v` 确认存在 docker-desktop，再运行 `wsl -d docker-desktop -- sysctl vm.max_map_count`。按[引擎内核参数排查](Elasticsearch启动失败.md)和当前版本报错要求处理，重启 Desktop 后重新读取，临时修改可能丢失。

## 其他服务的验收点

| 现场笔记 | 重建后先查什么 |
| --- | --- |
| [Nginx](../../Docker/win10专业版使用Docker安装开发环境/各环境/Nginx.md) 与 [Tomcat](../../Docker/win10专业版使用Docker安装开发环境/各环境/Tomcat.md) | Nginx 配置目录与静态根目录分开核对。Tomcat 先看 `/usr/local/tomcat` 是否被空目录遮住 |
| [MinIO](../../Docker/win10专业版使用Docker安装开发环境/各环境/Minio.md) 与 [Redis](../../Docker/win10专业版使用Docker安装开发环境/各环境/Redis.md) | 核对该版本的数据路径。Redis 原例用 `docker exec -ti redis_server redis-cli`，用它区分服务内部可达与外部端口可达 |
| [GitLab](../../Docker/win10专业版使用Docker安装开发环境/各环境/GitLab.md) 与 [Jenkins](../../Docker/win10专业版使用Docker安装开发环境/各环境/jenkins.md) | GitLab 分查配置、日志、数据挂载及 `222:22` 的 SSH 入口。Jenkins 原例从 8081 登录，构建前再检查 JDK、Maven 和插件 |

[Windows 原始目录](../../Docker/win10专业版使用Docker安装开发环境/README.md) · [Windows Compose 配置](../../../DockerCompose/Windows/README.md)
