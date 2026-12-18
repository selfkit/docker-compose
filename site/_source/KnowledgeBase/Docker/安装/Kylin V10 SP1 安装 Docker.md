# Kylin V10 SP1 安装 Docker

以下步骤对应麒麟 V10 SP1 环境。

> static版本
> 桌面版注意，安全中心->应用保护->关闭一些保护
（敏感参数已省略）
1. 下载docker-28.3.2.tgz https://download.docker.com/linux/static/stable/aarch64/
2. 将下载好的docker-28.3.2.tgz上传到服务器并解压`tar zxvf docker-28.3.2.tgz`
3. 拷贝可执行文件

```shell
cd docker/
cp * /usr/bin/
```

4. 编辑服务

```shell
# vim /usr/lib/systemd/system/docker.service
# cat /usr/lib/systemd/system/docker.service
# chmod +x /usr/lib/systemd/system/docker.service
# systemctl daemon-reload
# systemctl enable docker
# systemctl start docker
# systemctl status docker
[Unit]
Description=Docker Application Container Engine
Documentation=https://docs.docker.com
After=network-online.target firewalld.service
Wants=network-online.target

[Service]
Type=notify
ExecStart=/usr/bin/dockerd
ExecReload=/bin/kill -s HUP $MAINPID
LimitNOFILE=infinity
LimitNPROC=infinity
TimeoutStartSec=0
Delegate=yes
KillMode=process
Restart=on-failure
StartLimitBurst=3
（敏感参数已省略）

[Install]
WantedBy=multi-user.target

```

5. docker compose安装

```shell
# 创建插件目录
sudo mkdir -p /usr/libexec/docker/cli-plugins

# 下载静态编译的 Compose（适配麒麟系统）
（敏感参数已省略）
  -o /usr/libexec/docker/cli-plugins/docker-compose

# 设置执行权限
sudo chmod +x /usr/libexec/docker/cli-plugins/docker-compose

# 验证安装
docker compose version
```
