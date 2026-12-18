# Elasticsearch · 服务 启动检查

按日志中的错误关键词定位文件权限、内存或系统限制。

1. `[0.002s][error][logging]` Error opening log file 'logs/gc.log':  无权限
    1. 确认日志挂载目录允许 Elasticsearch 进程写入。
（敏感参数已省略）
    1. 修改elasticsearch/config/jvm.options中的xmx xms
    2. 修改重启未生效则，`find / -name jvm.options` 查询下docker里的这个文件，然后改。而能映射失败造成的
3. `max virtual memory areas vm.max_map_count [65530] is too low, increase to at least [262144]`
    - 编辑 /etc/sysctl.conf，追加以下内容：vm.max_map_count=262144 保存后，执行： sysctl -p
    - 或者以root 用户直接运行sysctl -w vm.max_map_count=262144(当前session有效）

4. `max file descriptors [4096] for elasticsearch process is too low, increase to at least [65535]`

   a.  ulimit -Hn  查看硬限制
   b. vim 更新配置文件 /etc/security/limits.conf , 在下面追加如下
   c. 退出用户重新登录，使配置生效

```xml
* soft nofile 65536
* hard nofile 65536
```

（敏感参数已省略）

[返回操作文档](README.md)
