---
name: "Flink 依赖镜像"
category: "基础环境"
summary: "扩展依赖"
description: "把自定义连接器和运行依赖复制进 Flink 镜像，供作业复用。"
---

# Flink 1.13.5 依赖镜像

基于 Scala 2.12 版本的 Flink。构建前准备本地 `lib/`，其中的文件会复制到 `/opt/flink/lib`。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 构建与检查依赖

```sh
docker build -t tannnn/flink:1.13.5-scala_2.12 .
docker run --rm --entrypoint ls tannnn/flink:1.13.5-scala_2.12 -l /opt/flink/lib
```

对照本地 `lib/` 检查依赖文件。镜像声明 8081 端口，运行集群时还需指定进程角色。
