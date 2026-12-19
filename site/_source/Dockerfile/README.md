# Dockerfile 构建手册

先选择构建目录，再按使用文档准备上下文。命令末尾的 `.` 指向当前构建上下文。遇到构建器或镜像拉取错误时，查阅[构建问题](ISSUES.md)。

构建时需要排除本机依赖、拆分打包阶段或为挂载目录准备初始数据，见 [Next.js 多阶段构建与首次初始化](../KnowledgeBase/实战手册/安装与启动/多阶段构建与初始化.md)。

## 镜像目录

- [CentOS 7、JDK 8 与 OpenResty](Centos7+java+nginx/README.md)
- [Java 17 与 OpenResty 联合镜像](apps/README.md)
- [CentOS 7 调试镜像](centos7/README.md)
- [Flink 1.13.5 依赖镜像](flink/README.md)
- [Java 17 应用运行镜像](jar/README.md)
- [OpenResty 静态站点镜像](openresty/README.md)
（敏感参数已省略）
- [Transfer Files 文件传输镜像](transfer-files/README.md)

## 多平台构建与镜像检查

> https://docs.docker.com/build/building/multi-platform/

### 主流架构

- linux/amd64
- linux/arm64
- linux/arm/v7
- linux/arm64/v8
- windows/amd64

### 多平台打包

> 逗号隔开

### docker build

在docker desktop的设置，常规中启用`使用 containerd 拉取和存储镜像`
`docker  build --platform linux/amd64,linux/arm64/v8 -t tannnn/common-jar-image:0.0.3.1 .`

#### 使用 Buildx

`docker buildx  build --platform linux/amd64,linux/arm64 -t tannnn/apps:0.0.1 .`

```shell
（敏感参数已省略）
docker buildx version
```

### 拉取特定平台的镜像

docker pull --platform linux/arm64 your-image:tag

### 查看 docker images 支持的平台

`docker manifest inspect <image>:<tag>`

`docker manifest inspect azul/zulu-openjdk:17`

## 设置国内镜像源加速

### Alpine版本

```dockerfile
# 【可选】配置国内镜像源加速（中国区用户取消注释）
# 阿里云镜像源
RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.aliyun.com/g' /etc/apk/repositories
# 或使用腾讯云镜像源
#RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.tencent.com/g' /etc/apk/repositories
# 或使用中科大镜像源
#RUN sed -i 's/dl-cdn.alpinelinux.org/mirrors.ustc.edu.cn/g' /etc/apk/repositories

# 【可选】安装 Python 编译依赖（支持从源代码编译Python）
# 注意：仅在需要上传Python源代码包(.tar.gz)进行编译时启用
# 预编译的Python运行时(如embed版本)无需此依赖
RUN apk add --no-cache \
    build-base \
    gcc \
    g++ \
    make \
    zlib-dev \
    openssl-dev \
    libffi-dev \
    readline-dev \
    sqlite-dev \
    bzip2-dev \
    xz-dev \
    ncurses-dev \
    gdbm-dev \
    tk-dev \
    libuuid \
    bash
```

### Debian版本

```dockerfile
# 阿里云镜像源
 RUN sed -i 's@http://.*archive.ubuntu.com@http://mirrors.aliyun.com@g' /etc/apt/sources.list && \
     sed -i 's@http://.*security.ubuntu.com@http://mirrors.aliyun.com@g' /etc/apt/sources.list
# 或使用腾讯云镜像源
# RUN sed -i 's@http://.*archive.ubuntu.com@http://mirrors.tencent.com@g' /etc/apt/sources.list && \
#     sed -i 's@http://.*security.ubuntu.com@http://mirrors.tencent.com@g' /etc/apt/sources.list
# 或使用中科大镜像源
# RUN sed -i 's@http://.*archive.ubuntu.com@http://mirrors.ustc.edu.cn@g' /etc/apt/sources.list && \
#     sed -i 's@http://.*security.ubuntu.com@http://mirrors.ustc.edu.cn@g' /etc/apt/sources.list

# 安装 Python 源代码编译所需的依赖（完整版）
# 注意：
# 1. 如果只使用预编译Python运行时（python-build-standalone），可以注释掉这些依赖
# 2. 如果需要从源代码编译Python，必须保留这些依赖
# 3. 这些依赖会增加约300MB的镜像大小
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
    # 基础编译工具
    build-essential \
    gcc \
    g++ \
    make \
    # Python编译必需的库
    libssl-dev \
    zlib1g-dev \
    libbz2-dev \
    libreadline-dev \
    libsqlite3-dev \
    libffi-dev \
    liblzma-dev \
    # 可选但推荐的库
    libncurses5-dev \
    libgdbm-dev \
    libgdbm-compat-dev \
    tk-dev \
    uuid-dev \
    # 工具
    wget \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*
```
