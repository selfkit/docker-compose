# Dockerfile 构建问题

先区分构建器不支持多平台、下载超时和仓库认证失败。更改 Docker Desktop 的镜像存储设置前，先备份现有工作环境。

## 多平台镜像构建失败

> https://docs.docker.net.cn/desktop/features/containerd/#enable-the-containerd-image-store
原环境尝试过以下设置。切换镜像存储后，原有镜像和容器可能暂时不可见。
1. 在 Docker Desktop 中导航到**设置**。（Navigate to Settings in Docker Desktop.）
2. 在**常规**选项卡中，选中**使用 containerd 拉取和存储镜像**。（In the General tab, check Use containerd for pulling and storing images.）
3. 选择**应用并重启**。（Select Apply & Restart.）

docker build --platform=linux/amd64,linux/arm64 .

## 历史排查记录

以下是原环境尝试过的命令和配置，未确认能解决问题。不要直接覆盖当前设置或关闭验证。
1. Multi-platform build is not supported for the docker driver.

```shell
# 创建并启用支持多平台的 Buildx 构建器
docker buildx create --use --name multi-platform-builder --driver docker-container
# 验证构建器是否支持多平台
docker buildx inspect --bootstrap
# 检查当前构建器的驱动和平台支持
docker buildx ls
# 切换到默认
docker context use default
docker buildx use default
```

2. dial tcp: lookup registry-1.docker.io i/o timeout

```shell
# $env:DOCKER_CONTENT_TRUST=0
export DOCKER_CONTENT_TRUST=0  # 关闭 Docker 内容信任
# $env:DOCKER_CLIENT_TIMEOUT=120
export DOCKER_CLIENT_TIMEOUT=120 # 强制使用 TLS 1.2v
# $env:DOCKER_TLS_VERSION="1.2"
export DOCKER_TLS_VERSION="1.2"
```

（敏感参数已省略）
- 启用 experimental

```json
{
  "builder": {
    "gc": {
      "defaultKeepStorage": "20GB",
      "enabled": true
    }
  },
  "experimental": true,
  "registry-mirrors": [
    "https://mirror.ccs.tencentyun.com",
    "https://hub-mirror.c.163.com",
    "https://mirror.baidubce.com",
    "https://docker.1panel.live"
  ]
}
```

- 添加 registry

```json
{
  "registry-mirrors": [
    "https://dockerpull.com",
    "https://hub.geekery.cn"
  ]
}
```

4. connection refused
需要开启代理
（敏感参数已省略）
6. failed to verify certificate
`ipconfig /flushdns`

[返回构建手册](README.md)
