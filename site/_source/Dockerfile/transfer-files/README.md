---
name: "文件传输站点"
category: "网站与工具"
summary: "文件分享"
description: "分阶段构建 Next.js 文件分享应用，最终镜像通过 Node.js 启动。"
---

# Transfer Files 文件传输镜像

需要在包含 Next.js 源码和锁文件的项目根目录构建。部署现成镜像可参考 [文件传输容器](../../DockerCompose/transferfiles/README.md)。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 介绍

项目名称：Transfer Files - 开源跨平台文件传输工具
项目官网：https://transferfiles.pro/
开源仓库：https://github.com/CoderLim/transfer-files
（敏感参数已省略）

## 部署参考

1. https://www.nextjs.cn/docs/deployment
2. https://github.com/vercel/next.js/blob/canary/examples/with-docker/Dockerfile

## 构建

> 如果源码中已包含构建文件和 standalone 配置，核对依赖后直接构建。
1. 将 Dockerfile 复制到 Transfer Files 项目根目录。
2. 打开项目中`next.config.js`文件，在nextConfig节点中添加`output: 'standalone',`
3. 执行 npm install
4. 执行 docker build  -t tannnn/transferfiles:0.0.1 .

## 运行

```sh
（敏感参数已省略）
```
