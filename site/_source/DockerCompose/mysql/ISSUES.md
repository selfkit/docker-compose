# MySQL · 配置未生效与日志权限

从 MySQL 启动日志判断是配置被忽略，还是日志路径不可写。

## mysqld: `[Warning]` World-writable config file '/etc/mysql/my.cnf' is ignored.

### linux

1. my.cnf的权限不能为777
2. 正确的权限 644  或则 444（chmod a-w my.cnf）

### Windows

原 Windows 环境将配置放在 `C:\Users` 下解决了共享问题。请核对 Docker Desktop 的共享路径和文件权限。

## Could not open file '/var/log/mysql/error.log' for error logging: Permission denied

检查 `./logs` 是否存在，并确认容器内的 MySQL 用户可以写入。

[返回操作文档](README.md)
