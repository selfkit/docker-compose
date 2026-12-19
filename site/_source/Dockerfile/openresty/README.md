---
name: "OpenResty 静态站点"
category: "网站与工具"
summary: "静态站点"
description: "把前端构建产物与 Nginx 配置打进镜像，用于独立发布静态网站。"
---

# OpenResty 静态站点镜像

构建前检查 `conf/default.conf`、`mconf/nginx.conf` 以及 `htmldef/`、`htmlcust/`。运行时如覆盖挂载这些路径，以挂载内容为准。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 构建镜像

```shell
docker build -t tannnn/openresty:192.0.2.2 .
```

## 启动容器

> https://www.runoob.com/docker/docker-run-command.html

```shell
 docker run --name nginx  -p 80:80 -p 443:443  tannnn/openresty:192.0.2.2
```

### 后台运行

```shell
docker run -d
```

### 挂载目录

> 1. `/usr/local/openresty/nginx/htmlcust` 自定义页面内容 ， ps: 后续可以在这里添加新的页面，也可以自己映射一个目录
> 2. `/usr/local/openresty/nginx/html` 默认页面内容
> 3. `/usr/local/openresty/https ssl` 证书存放目录
（敏感参数已省略）
> 5. `/etc/nginx/conf.d/` nginx配置文件集合

```shell
 docker run  -v "./htmlcust:/usr/local/openresty/nginx/htmlcust" tannnn/openresty:192.0.2.2
```

### 环境变量

#### 时区

```shell
docker run -e TZ=Asia/Shanghai
```

## 访问页面

1. home page: http://127.0.0.1
2. time page: http://127.0.0.1/time/
