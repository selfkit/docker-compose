# Docker 远程访问

**以下是历史配置，直接监听 `0.0.0.0:2375` 会暴露未认证的 Docker 接口。** 请先阅读[受保护的远程访问](https://docs.docker.com/engine/security/protect-access/)，不要直接套用明文监听示例。

> https://www.itshangxp.com/docker/docker-remote/

## 1. 编辑 docker.service 文件

```shell
vim /usr/lib/systemd/system/docker.service
```

找到 `[Service]` 节点，修改 ExecStart 属性，增加 -H tcp://0.0.0.0:2375

```shell
[Service]
Type=notify
# the default is not to use systemd for cgroups because the delegate issues still
# exists and systemd currently does not support the cgroup feature set required
# for containers run by docker
ExecStart=/usr/bin/dockerd -H fd:// --containerd=/run/containerd/containerd.sock  -H tcp://0.0.0.0:2375
ExecReload=/bin/kill -s HUP $MAINPID
TimeoutStartSec=0
RestartSec=2
Restart=always

```

## 2. 重启 Docker 服务，使配置生效

```shell
systemctl daemon-reload
systemctl restart docker
```

## 3. 配置 Docker 安全访问

> [CA证书的加密方法](https://docs.docker.com/engine/security/protect-access/)

https://www.itshangxp.com/docker/docker-remote/#toc-heading-3
