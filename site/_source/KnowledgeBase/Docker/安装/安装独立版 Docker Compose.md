# 安装独立版 Docker Compose

这里记录旧版 `docker-compose` 的安装和排障。仓库操作文档使用 `docker compose`，已有该命令时可跳过本篇。

> docker 高版本默认集成了， 命令由 docker-componse 改成了 docker componse

## 错误集合

### `unix /var/run/docker.sock: connect: permission denied`

> 权限组不对，修改一下

```shell
## docker-compose 这是路径看下面你安装在哪儿的一般`/usr/local/bin/` 或 `/usr/bin` 下
sudo chown root:root docker-compose
```

## 官方安装

> https://www.runoob.com/docker/docker-compose.html
>  版本在：https://github.com/docker/compose/releases/ 查看

```shell
（敏感参数已省略）

# 设置权限
$ sudo chmod 777 /usr/local/bin/docker-compose

# 测试
$ docker-compose --version
# sudo: docker-compose: command not found 解决方法
$ sudo cp -r  /usr/local/bin/docker-compose  /usr/bin/docker-compose
```

##  pip3安装

> 不建议使用

```shell
# 安装EPEL软件包
sudo yum -y install epel-release
# 安装pip3
sudo yum install -y python36-pip
# 升级
sudo pip3 install --upgrade pip
# 验证pip3版本
pip3 --version
# docker-compose安装
sudo pip3 install -U docker-compose
# 验证docker-compose版本
docker-compose --version
# 安装补全插件
# curl -L https://raw.githubusercontent.com/docker/compose/1.25.0/contrib/completion/bash/docker-compose > /etc/bash_completion.d/docker-compose
```

## 离线安装

```shell
#查看系统型号
uname -s
uname -m
# 拿到之后去 https://github.com/docker/compose/releases/ 找 文件下载 docker-compose-$(uname -s)-$(uname -m)
# 下载之后手动上传上去
## 上传到 /usr/local/bin/
$ cd /usr/local/bin/
# 修改名字
$ mv docker-compose-linux-x86_64 docker-compose
# 设置权限
$ sudo chmod +x /usr/local/bin/docker-compose
# 测试
$ docker-compose --version

# sudo: docker-compose: command not found 解决方法
$ sudo cp -r  /usr/local/bin/docker-compose  /usr/bin/docker-compose
```
