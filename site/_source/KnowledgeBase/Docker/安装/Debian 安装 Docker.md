# Debian 安装 Docker

选择一组适用的软件源，再安装软件包并运行示例容器。

> 参考：https://docs.docker.com/engine/install/debian/
> 参考：https://www.runoob.com/docker/debian-docker-install.html

### 1. 卸载冲突包

```shell
for pkg in docker.io docker-doc docker-compose podman-docker containerd runc; do sudo apt-get remove $pkg; done
```

### 2. 使用apt安装

#### a. 设置 Docker 的 apt 仓库

```shell
# 清理现有配置
sudo rm -f /etc/apt/sources.list.d/docker.list
sudo apt-get update
```

```shell
# Add Docker's official GPG key:
sudo apt-get update
sudo apt-get upgrade
sudo apt-get install ca-certificates curl gnupg apt-transport-https  software-properties-common
# 创建密钥目录并设置权限
sudo install -m 0755 -d /etc/apt/keyrings
# 官方
# sudo curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
# 阿里云
# 添加阿里云GPG密钥
# sudo mkdir -p /etc/apt/keyrings
# 使用阿里云镜像源（适合中国用户）
sudo curl -fsSL https://mirrors.aliyun.com/docker-ce/linux/debian/gpg -o /etc/apt/keyrings/docker.asc

sudo chmod a+r /etc/apt/keyrings/docker.asc

# Add the repository to Apt sources:
## 官方
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

## 阿里云镜像源
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://mirrors.aliyun.com/docker-ce/linux/debian \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# 更新软件包索引
sudo apt-get update


```

如果您使用的是衍生发行版，例如 Kali Linux，您可能需要替换该命令中预期打印版本代号的部分`$(. /etc/os-release && echo "$VERSION_CODENAME")`替换为相应 Debian 版本的代号，例如 bookworm 。

```shell
# 可以使用这个差
root@THTF-pc:~# cat /etc/debian_version
bullseye/sid

```

#### b. 安装 Docker 软件包

```shell
sudo apt-get install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
# 强制安装
sudo apt-get install -y --allow-unauthenticated docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

#### c. 通过运行 hello-world 镜像来验证安装是否成功

```shell
sudo docker run hello-world
```
