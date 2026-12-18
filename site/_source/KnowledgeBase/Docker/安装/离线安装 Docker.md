# 离线安装 Docker

先在联网机器上准备安装包和依赖，再转移到目标服务器。

> 所有系统都差不多，镜像不一样而已，yum apt

### 在有网的机器上面下载好docker离线数据

> https://yeasy.gitbook.io/docker_practice/install/offline

#### 下载清华的镜像源文件

```shell
#下载清华的镜像源文件
wget -O /etc/yum.repos.d/docker-ce.repo https://download.docker.com/linux/centos/docker-ce.repo
sudo sed -i 's+download.docker.com+mirrors.tuna.tsinghua.edu.cn/docker-ce+' /etc/yum.repos.d/docker-ce.repo
yum update

## 查看源里的版本
sudo yum list docker-ce --showduplicates|sort -r

Loading mirror speeds from cached hostfile
Loaded plugins: fastestmirror
docker-ce.x86_64    3:20.10.9-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.8-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.8-3.el7             @/docker-ce-20.10.8-3.el7.x86_64
docker-ce.x86_64    3:20.10.7-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.6-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.5-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.4-3.el7             docker-ce-stable
docker-ce.x86_64    3:20.10.3-3.el7             docker-ce-stable
....
```

#### 下载到指定文件夹

```shell
sudo yum install --downloadonly --downloaddir=/tmp/docker-20.10 docker-ce-20.10.8-3.el7  docker-ce-cli-20.10.8-3.el7
```

#### 复制到目标服务器之后进入文件夹安装

```shell
cd /tmp/docker-20.10
yum install *.rpm
```

#### 启动

> 1. 启动Docker
>
> ```shell
> systemctl start docker
> ```
> 2. 停止Docker
> ```shell
> systemctl stop docker
> ```
> 3. 重启Docker
> ```shell
> systemctl restart docker
> ```
> 3. 查看Docker状态
> ```shell
> systemctl status docker
> ```
> 3. 开机自启Docker
> ```shell
> systemctl enable docker
> ```
