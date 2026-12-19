---
name: "Nginx"
category: "网络与网关"
summary: "网关与证书"
description: "为网站配置反向代理、管理面板和证书。"
variants:
  docker-compose-nginx.yml:
    name: "OpenResty 网关"
    description: "托管静态页面，或按域名和路径把请求转发到后端服务。"
  docker-compose-certd.yml:
    name: "CertD 证书管理"
    description: "管理 HTTPS 证书的申请、续期与部署。"
  docker-compose-nginxui.yml:
    name: "Nginx UI 管理面板"
    description: "通过网页查看和维护 Nginx 的站点与代理配置。"
  docker-compose-openresty-manager.yml:
    name: "OpenResty Manager"
    description: "通过管理面板维护 OpenResty 网关和站点规则。"
---

# Nginx 与 OpenResty · 操作指南

按用途选择 Web 服务、管理界面或证书工具。不同入口使用各自的挂载目录。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[OpenResty 重载时 PID 无效](docker-compose-nginx.ISSUES.md) · [Nginx UI 找不到 /sbin/init](docker-compose-nginxui.ISSUES.md)

## [docker-compose-certd.yml](docker-compose-certd.yml)

| 服务 | 端口映射 |
| --- | --- |
| `certd` | `7001:7001` |

```sh
docker compose -f docker-compose-certd.yml -p certd config --quiet &&
docker compose -f docker-compose-certd.yml -p certd up -d
docker compose -f docker-compose-certd.yml -p certd ps
```

## [docker-compose-nginx.yml](docker-compose-nginx.yml)

先替换示例镜像中的占位标签，确认 `./mconf/nginx.conf` 是文件，`./conf/` 内有站点配置。主配置的 `http` 块应包含 `include /etc/nginx/conf.d/*.conf;`。参见 [OpenResty 站点、证书与代理示例](../../KnowledgeBase/实战手册/现场排障/OpenResty站点配置.md)。

| 服务 | 端口映射 |
| --- | --- |
| `openresty` | `80:80`、`443:443` |

```sh
docker compose -f docker-compose-nginx.yml -p nginx config --quiet &&
docker compose -f docker-compose-nginx.yml -p nginx up -d
docker compose -f docker-compose-nginx.yml -p nginx ps
```

## [docker-compose-nginxui.yml](docker-compose-nginxui.yml)

| 服务 | 端口映射 |
| --- | --- |
| `nginx-ui` | `8080:80`、`8443:443` |

```sh
docker compose -f docker-compose-nginxui.yml -p nginx config --quiet &&
docker compose -f docker-compose-nginxui.yml -p nginx up -d
docker compose -f docker-compose-nginxui.yml -p nginx ps
```

## [docker-compose-openresty-manager.yml](docker-compose-openresty-manager.yml)

| 服务 | 端口映射 |
| --- | --- |
| `openresty-manager` | `34567:34567`、`180:80`、`1443:443` |

```sh
docker compose -f docker-compose-openresty-manager.yml -p nginx config --quiet &&
docker compose -f docker-compose-openresty-manager.yml -p nginx up -d
docker compose -f docker-compose-openresty-manager.yml -p nginx ps
```

## OpenResty 服务

- 端口：80 / 443
- 访问地址：http://localhost
- 访问地址：https://localhost/time/

### volumes 说明

1. htmlcust 自定义页面内容 ， ps: 后续可以在这里添加新的页面，也可以自己映射一个目录
2. htmldef 默认页面内容
3. https ssl 证书存放目录
4. mconf/nginx.conf nginx著配置文件 ， ps : include /etc/nginx/conf.d/*.conf; 所以这个文件不要动，只需要修改或添加 conf/目录中的文件
5. conf nginx配置文件集合

### images

https://hub.docker.com/r/openresty/openresty

### 构建镜像

[OpenResty 构建说明](../../Dockerfile/openresty/README.md)

### 常用配置

https://example.invalid/omitted

## 管理界面

### Nginx UI

> 对于我没什么用, 无法管理原生的nginx,只是我测试的时候管理失败

#### 访问

> http://127.0.0.1:8080

（敏感参数已省略）

#### nginx 管理

> 脚本安装才可以管理
https://github.com/0xJacky/nginx-ui/blob/dev/README-zh_CN.md#%E4%BD%BF%E7%94%A8%E5%89%8D%E6%B3%A8%E6%84%8F

#### 文档

[nginxui](https://nginxui.com/zh_CN/guide/config-openai.html)

### openresty-manager

> 对于我没什么用, 无法管理原生的nginx,只是我测试的时候管理失败

#### 访问

> http://127.0.0.1:34567

（敏感参数已省略）

#### 仓库

https://github.com/Safe3/openresty-manager/tree/main/docker

## SSL 证书

> 对于我没什么用，我测试有问题

> https://github.com/certd/certd
> 这个工具还有点问题不建议使用

CertD 是一个免费全自动申请和部署SSL证书的工具。
后缀D取自linux守护进程的命名风格，意为证书守护进程。
本项目不仅支持证书申请过程自动化，还可以自动化部署证书，让你的证书永不过期。

### 访问

- http://127.0.0.1:7001
（敏感参数已省略）

### 特性

1. 全自动申请证书（支持阿里云、腾讯云、华为云注册的域名）
2. 全自动部署证书（目前支持服务器上传部署、部署到阿里云、腾讯云等）
3. 支持通配符域名
4. 支持多个域名打到一个证书上
5. 邮件通知
6. 证书自动更新
7. 免费、免费、免费（阿里云单个通配符域名证书最便宜也要1800/年）

[返回容器目录](../README.md)
