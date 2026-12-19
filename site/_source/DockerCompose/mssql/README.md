---
name: "SQL Server"
category: "数据存储"
summary: "关系数据库"
description: "运行 SQL Server 2022，用于 SQL Server 应用联调和查询验证。"
---

# Microsoft SQL Server · 操作指南

（敏感参数已省略）

## [docer-compse-mssql.yaml](docer-compse-mssql.yaml)

| 服务 | 端口映射 |
| --- | --- |
| `sqlserver` | `1433:1433` |

```sh
docker compose -f docer-compse-mssql.yaml -p mssql config --quiet &&
docker compose -f docer-compse-mssql.yaml -p mssql up -d
docker compose -f docer-compse-mssql.yaml -p mssql ps
```

## 源文件

> https://learn.microsoft.com/zh-cn/sql/linux/quickstart-install-connect-docker?view=sql-server-ver16&tabs=cli&pivots=cs1-bash

## 参数

| 参数                                           | 说明                                                         |
| ---------------------------------------------- | ------------------------------------------------------------ |
| `-e "ACCEPT_EULA=Y"`                           | 将 `ACCEPT_EULA` 变量设置为任意值，以确认接受最终用户许可协议。 SQL Server 映像的必需设置。 |
（敏感参数已省略）
| `-e "MSSQL_COLLATION=<SQL_Server_collation>"`  | 指定自定义 SQL Server 排序规则，而不使用默认值 `SQL_Latin1_General_CP1_CI_AS`。 |
| `-p 1433:1433`                                 | 将主机环境中的 TCP 端口（第一个值）映射到容器中的 TCP 端口（第二个值）。 在此示例中，SQL Server 侦听容器中的 TCP 1433，此容器端口随后会对主机上的 TCP 端口 1433 公开。 |
| `--name sql1`                                  | 为容器指定一个自定义名称，而不是使用随机生成的名称。 如果运行多个容器，则无法重复使用相同的名称。 |
| `--hostname sql1`                              | 用于显式设置容器主机名。 如果未指定主机名，则主机名默认为容器 ID，这是随机生成的系统 GUID。 |
| `-d`                                           | 在后台运行容器（守护程序）。                                 |
| `mcr.microsoft.com/mssql/server:2022-latest`   | SQL Server Linux 容器映像。                                  |

## 使用

### 进入容器

```shell
docker exec -it sqlserver bash
```

### 使用sqlcmd链接上数据库命令终端创建数据

```shell
（敏感参数已省略）
```

### 其它命令

```shell
# 查询数据库
SELECT Name from sys.Databases
GO

# 创建数据库
create database mytest COLLATE Chinese_PRC_CI_AS
GO
```

#### 示例

```shell
1> select Name from sys.Databases
2> GO
Name
--------------------------------------------------------------------------------------------------------------------------------
master
tempdb
model
msdb
db_demo
cm_2020
```

s

[返回容器目录](../README.md)
