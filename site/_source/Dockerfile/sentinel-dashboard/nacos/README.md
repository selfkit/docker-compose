---
name: "Sentinel 控制台"
category: "网站与工具"
summary: "流量控制台"
description: "打包 Sentinel 管理端，用于查看应用流量和维护限流规则。"
---

# 接入 Nacos 的 Sentinel Dashboard

先将 `sentinel-dashboard.jar` 放在构建上下文根目录。运行前检查 `NACOS_SERVER_ADDR` 等参数。推送镜像前请换成自己的仓库地址。

[查看 Dockerfile](Dockerfile) · [构建问题](../../ISSUES.md) · [镜像目录](../../README.md)

## 制作镜像

```shell
# 构建镜像
docker build -t registry.cn-hangzhou.aliyuncs.com/zhengqing/sentinel-dashboard:1.8.4-nacos . --no-cache
```

## 推送镜像（可选）

```sh
docker push registry.cn-hangzhou.aliyuncs.com/zhengqing/sentinel-dashboard:1.8.4-nacos
```
