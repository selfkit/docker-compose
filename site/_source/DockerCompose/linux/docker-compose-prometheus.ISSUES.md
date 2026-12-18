# Prometheus 提示 permission denied

先查看日志中的具体路径。`prometheus.yml` 和 `config.yml` 需要可读，`prometheus_data/` 需要允许容器用户写入。检查挂载目录属主和权限，避免递归开放整个配置目录。

[返回操作文档](README.md)
