# 无法创建 servers.db

出现 `mv: cannot create regular file /app/data/servers.db: Permission denied` 时，检查 `./data` 是否挂载到 `/app/data`，并确认容器用户可写。缺失的数据库会在重启时初始化，排障前保留现有数据库。

[返回操作文档](README.md)
