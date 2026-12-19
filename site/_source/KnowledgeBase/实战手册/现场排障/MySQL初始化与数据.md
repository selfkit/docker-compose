# MySQL 改了密码没生效，重建后数据像丢了

先别清理数据目录。遇到空库、密码失效或初始化脚本没执行，优先查三个对象：客户端实际连到的实例、容器实际挂载的数据目录、该目录第一次初始化的时间。

## 第一步：确认连的到底是哪一个 MySQL

[仓库单机配置](../../../DockerCompose/mysql/docker-compose-mysql.yml)默认发布 `3316:3306`。在宿主机上先核对真实发布的端口，再从原来的客户端查目标。示例命令用 TCP，避免本机客户端通过 Unix socket 误连另一套 MySQL。

```sh
docker port mysql 3306/tcp
docker inspect --type container -f '{{range .Mounts}}{{println .Type .Name .Source "->" .Destination}}{{end}}' mysql
docker logs --timestamps --tail 100 mysql 2>&1
```

在能登录的客户端，用实际账号连接。若上一条输出不是 3316，更换 `-P` 后的值。保留 `-p` 让客户端交互读取密码。

```sh
mysql --protocol=TCP -h 127.0.0.1 -P 3316 -u tan -p \
  -e 'SELECT @@server_uuid, @@hostname, @@port, @@datadir, DATABASE(), CURRENT_USER(); SHOW DATABASES;'
```

- `@@server_uuid` 与之前记录不同，先查是否切换了实例或初始化了新目录。结合挂载来源共同判断。
- `@@port` 是实例内部端口，本例返回 3306 属正常。没有用 `-D` 选默认库时，`DATABASE()` 可以为 NULL。
- `SHOW DATABASES` 受权限影响。用 `CURRENT_USER()` 核对实际匹配的账号，再确认它可以看到哪些库。

## 第二步：核对持久化来源

| 发生了什么 | 应看哪项证据 | 下一步 |
| --- | --- | --- |
| 搬了项目目录后库是空的 | `/var/lib/mysql` 对应的 `bind` 绝对路径 | 对比原部署的 `./data`。新目录可能已经被初始化 |
| 改了 `-p` 或项目名后卷变了 | `volume` 的真实 Name、`docker volume ls` 和 `docker volume inspect 卷名` | 对照部署记录定位旧卷。项目自动命名的卷可能随项目名变化 |
| 重建后又出现一套空数据 | 是否没有持久挂载，或依赖了匿名卷 | 保留现有容器和卷，先做只读盘点，确认旧容器与原卷的对应关系 |

发现新旧两套数据时，暂停可能写错库的业务流量，分别保留备份。确认需要恢复的版本和备份可用性后再切换。避免两个 MySQL 进程同时使用同一数据目录。[Docker 卷管理](https://docs.docker.com/engine/storage/volumes/) · [down -v 会删除哪些卷](https://docs.docker.com/reference/cli/docker/compose/down/)

## 第三步：分清首次初始化和日常修改

[MySQL 官方镜像说明](https://github.com/docker-library/docs/blob/master/mysql/content.md)明确了初始化变量和 `/docker-entrypoint-initdb.d` 的作用时机。

- **旧库改密码**　已经初始化的目录不会因为更改 `MYSQL_ROOT_PASSWORD`、`MYSQL_USER` 或 `MYSQL_PASSWORD` 自动改账号。通过有权限的数据库管理流程轮换凭据，再同步应用配置，最后用应用账号新建连接验证。
- **补了一份 SQL**　把 SQL 放进 `./init` 后，重启已有库通常不会执行。先查迁移版本和实际表结构，审核后用迁移工具补缺失的步骤。若第一次初始化中断，逐项确认已执行部分，避免整批重复导入。
- **允许空密码的开关**　仓库出现过 `MYSQL_ALLOW_EMPTY_PASSWORD: 'no'`。官方镜像按非空值判断这个选项，字符串 `'no'` 仍是非空。部署副本中删去该选项并使用有效密钥。仅凭这一行无法判断现存账号是否为空密码。

## 配置改了仍用旧值

[原始记录](../../../DockerCompose/mysql/ISSUES.md)中 `World-writable config file` 表示 MySQL 忽略了所有人都能写的配置文件。先核对容器里文件的真实名称、权限与 `[mysqld]` 段，再查运行值。`Could not open file ... Permission denied` 则需要核对日志目录的写入权限。

```sql
SHOW VARIABLES LIKE 'max_connections';
SHOW VARIABLES LIKE 'character_set_server';
SHOW VARIABLES LIKE 'log_error';
```

换成你刚修改的参数逐条确认。还可对照 [MySQL 配置读取规则](https://dev.mysql.com/doc/refman/8.0/en/option-files.html) 和 [Cloud 文件名尾部多引号的例子](挂载与权限.md)。

**恢复验收**要从原应用账号读到已知历史记录，核对最新业务时间，并确认重连后仍指向预期实例。能登录空库不足以证明数据恢复。

[返回故障速查](../故障速查.md)
