---
name: "CentOS 7 调试环境"
category: "基础环境"
summary: "系统调试"
description: "准备带常用命令行工具的 CentOS 7 环境，用于复现旧项目的问题。"
---

# CentOS 7 调试镜像

在 CentOS 7 上安装 Vim、net-tools 和 glibc.i686，默认工作目录为 `/usr/local`。构建依赖可用的 yum 软件源。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 构建与验证

```sh
docker build -t centos7 .
docker run --rm -it centos7 /bin/bash
```

（敏感参数已省略）
