# 镜像源与 daemon.json

以下为历史环境示例。合并前核对已有配置和镜像源可用性。

> 没有就创建一个

```yml
vim /etc/docker/daemon.json
{
"registry-mirrors" : [
  "https://docker.1panel.live",
  "http://registry.docker-cn.com",
  "http://docker.mirrors.ustc.edu.cn",
  "http://hub-mirror.c.163.com"
]
# 我常用的
 "registry-mirrors" : [
    "https://dockerproxy.1panel.live",
    "https://docker.1panel.live",
    "https://docker.1panelproxy.com",
    "https://proxy.1panel.live"
  ]
}
  systemctl daemon-reload
  systemctl restart docker
```

## daemon.json 配置

1. 修改默认数据目录

```json
{
"data-root": "/opt/docker/data"
}
```

2. 修改日志

```json
{
  "log-driver":"json-file",
  "log-opts": {"max-size":"500m", "max-file":"3"}
}
```

3. 修改网段

```json
{
  "default-address-pools":[
    {"base":"172.21.0.0/16","size":24},
    {"base":"172.22.0.0/16","size":24},
    {"base":"172.23.0.0/16","size":24}
  ]
}
```
