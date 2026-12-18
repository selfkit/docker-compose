# 欧拉系统安装 Docker

按软件源、网络转发、安装与验证的顺序检查。

> 1. 原文 https://example.invalid/omitted
> 2. 官方：https://www.hiascend.com/doc_center/source/zh/quick-installation/23.0.RC2/quickinstg/900_PoD_A2/quickinstg_900_PoD_A2_0031.html
> 3. 系统详情： openEuler release 22.03 (LTS-SP1)
> 4. 网络情况：在线

### 配置软件源

#### 配置CentOS软件源

1. 新增CentOS软件源

```shell
wget -O /etc/yum.repos.d/CentOS-Base.repo https://mirrors.huaweicloud.com/repository/conf/CentOS-7-reg.repo
```

2. 修改CentOS-7-reg.repo

```shell
sed -i 's/$releasever/7/g' /etc/yum.repos.d/CentOS-Base.repo
```

3. 查看以下修改效果

> 应该所有的$releasever都变成7才对
>

```shell
cat /etc/yum.repos.d/CentOS-Base.repo
```

#### 配置Docker CE软件源

1. 添加Docker-CE软件源

> 源博主使用时华为: [https://repo.huaweicloud.com/docker-ce/linux/centos/docker-ce.repo](https://repo.huaweicloud.com/docker-ce/linux/centos/docker-ce.repo)
>
> 我使用会发现里面的源地址是 docker的官方地址导致我下载很慢所以改成了阿里的
>

```shell
wget -O /etc/yum.repos.d/docker-ce.repo http://mirrors.aliyun.com/docker-ce/linux/centos/docker-ce.repo
```

2. 修改docker-ce.repo

```shell
sed -i 's/$releasever/7/g' /etc/yum.repos.d/docker-ce.repo
```

3. 查看以下修改效果

> 应该所有的$releasever都变成7才对
>

```shell
cat /etc/yum.repos.d/docker-ce.repo
```

#### 刷新软件源

```shell
yum clean all && yum makecache
```

### 允许IPv4转发

> 这一步很重要，最开始我是使用yum安装的，然后发现容器之间无法通信，所以才找到的这篇文章
>

Docker运行需要允许网络转发

```shell
nano /etc/sysctl.conf
```

将其中的net.ipv4.ip_forward修改为1

```shell
net.ipv4.ip_forward=1
```

![](https://example.invalid/omitted)

### 安装Docker CE

1. 删除旧版本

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

2. 安装

```shell
sudo yum install docker-ce docker-ce-cli containerd.io docker-compose-plugin
```

3. 启动

```shell
sudo systemctl start docker
```

4. 开机运行

```shell
sudo systemctl enable docker
```

#### 测试

```shell
sudo docker run hello-world
```

#### Docker免Root运行

```shell
usermod -aG docker ${USER}
```

#### 移除软件源

保持系统干净，因为非官方指定的软件源，故还是选择避免污染

Docker

```shell
mv /etc/yum.repos.d/docker-ce.repo /etc/yum.repos.d/docker-ce.repo.bak
```

CentOS

```shell
mv /etc/yum.repos.d/CentOS-Base.repo /etc/yum.repos.d/CentOS-Base.repo.bak
```

刷新

```shell
yum clean all && yum makecache
```
