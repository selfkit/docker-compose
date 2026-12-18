# CentOS 环境安装与卸载

保留两种卸载方式和软件源安装记录。新装环境可从安装部分开始，卸载前先确认数据备份。

## 卸载docker

> https://docs.docker.com/engine/install/centos/#uninstall-old-versions

### centos

```shell
sudo yum remove docker \
                  docker-client \
                  docker-client-latest \
                  docker-common \
                  docker-latest \
                  docker-latest-logrotate \
                  docker-logrotate \
                  docker-engine
```

### 方法二

1. 查看已安装的 Docker 包 `sudo yum list installed | grep docker`
2. 卸载相关包 `sudo yum remove -y 'docker*'` `sudo yum remove -y containerd.io.x86_64`

## 安装docker

### centos

> [也可以参考官网](https://docs.docker.com/engine/install/centos/)
> 建议官网操作或者下面的换源，因为yum安装的不新

```shell
# 更新源
sudo yum update
# update 出现问题可以清下缓存
sudo yum clean all
# 通过yum源安装docker
sudo yum -y install docker
# 启动docker
sudo systemctl start docker
# 开机自启
sudo systemctl enable docker
# 检查日志
journalctl -u docker --no-pager -n 50
```

#### 添加源安装

> 删除添加的源 `cd /etc/yum.repos.d/ && rm -rf docker-ce.repo`

```shell
# 更新源
sudo yum update
# 安装软件包
sudo yum install -y yum-utils device-mapper-persistent-data lvm2
# 下载 docker yum 源
sudo yum-config-manager --add-repo https://download.docker.com/linux/centos/docker-ce.repo
# 按版本降序列出 docker 版本
sudo yum list docker-ce --showduplicates | sort -r
# 选择版本下载
sudo yum install docker-ce-19.03.5
# 启动 docker
sudo systemctl start  docker
# 查看 docker 版本
sudo docker version
```

```shell
[root@localhost ~]# sudo yum list docker-ce --showduplicates | sort -r
 * updates: mirrors.ustc.edu.cn
This system is not registered with an entitlement server. You can use subscription-manager to register.
              : subscription-manager
 * remi-safe: mirrors.tuna.tsinghua.edu.cn
Loading mirror speeds from cached hostfile
Loaded plugins: fastestmirror, langpacks, product-id, search-disabled-repos,
 * extras: mirrors.ustc.edu.cn
 * epel: mirrors.bfsu.edu.cn
docker-ce.x86_64            3:25.0.3-1.el7                      docker-ce-stable
docker-ce.x86_64            3:25.0.2-1.el7                      docker-ce-stable
docker-ce.x86_64            3:25.0.1-1.el7                      docker-ce-stable
docker-ce.x86_64            3:25.0.0-1.el7                      docker-ce-stable


[root@localhost ~]# sudo yum install docker-ce-25.0.3
Loaded plugins: fastestmirror, langpacks, product-id, search-disabled-repos, subscription-manager

This system is not registered with an entitlement server. You can use subscription-manager to register.

Loading mirror speeds from cached hostfile
 * base: mirrors.aliyun.com

```

##### 错误处理

1. Error: 为仓库 'docker-ce-stable' 下载元数据失败 : Cannot download repomd.xml: Cannot download repodata/repomd.xml: All mirrors were tried
> /etc/yum.repos.d/docker-ce.repo

```text
把 [docker-ce-stable] 下 的 enabled=1 修改成 enabled=0
```

（敏感参数已省略）
- yum list 会检查 所有已启用的仓库，而你的系统可能启用了 PostgreSQL 的仓库（pgdg-redhat-repo）。
（敏感参数已省略）

替代方法：临时禁用 PostgreSQL 仓库`sudo yum --disablerepo=pgdg* list docker-ce --showduplicates | sort -r`

3. failed to start daemon: Error initializing network controller: error creating default "bridge" network: Failed to program NAT chain: INVALID_ZONE: docker
> https://example.invalid/240.html

```json
{
  "iptables": false
}
```

4. networks have same bridge name

删除所有 Docker 网络（重置网络配置）`sudo rm -rf /var/lib/docker/network`
