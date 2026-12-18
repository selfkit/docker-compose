# docker-compose

对Docker容器集群的快速编排，一个定义和运行多容器的docker应用工具。 通过YMAL文件配置创建和运行所有的服务。

### docker-compose-portainer.yml

> yml配置可参考 docker-compose.yml（公开版未附）

```yml
（敏感参数已省略）
version: '3'
services:
  portainer:
    image: registry.cn-hangzhou.aliyuncs.com/zhengqing/portainer:1.24.1  # 原镜像`portainer/portainer:1.24.1`
    container_name: portainer                                            # 容器名为'portainer'
    restart: always                                                      # 指定容器退出后的重启策略为始终重启
    volumes:                                                             # 数据卷挂载路径设置,将本机目录映射到容器目录
      - "/var/run/docker.sock:/var/run/docker.sock"
      - "./portainer/data:/data"
    environment:                        # 设置环境变量,相当于docker run命令中的-e
      TZ: Asia/Shanghai
      LANG: en_US.UTF-8
    ports:                              # 映射端口
      - "9000:9000"
```

运行

```shell
（敏感参数已省略）
# -f：指定docker-compose.yml文件路径
# -d：后台启动
（敏感参数已省略）
```
