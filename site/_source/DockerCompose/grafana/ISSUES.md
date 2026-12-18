# Grafana 数据目录不可写

若日志显示 `/var/lib/grafana` 无法写入，核对宿主机 `./data` 的属主和写权限。日志挂载在 `./log`，也需要允许 Grafana 用户写入。

[返回操作文档](README.md)
