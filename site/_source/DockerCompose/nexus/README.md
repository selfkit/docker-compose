---
name: "Nexus"
category: "开发与运维"
summary: "制品仓库"
description: "集中保存和分发项目依赖、构建产物与容器镜像。"
---

# Nexus 仓库 · 操作指南

先完成管理端初始化，再设置访问前缀、镜像仓库与反向代理。

## [docker-compose-nexus.yml](docker-compose-nexus.yml)

| 服务 | 端口映射 |
| --- | --- |
| `nexus` | `1100:8081`、`1102:1102` |

```sh
docker compose -f docker-compose-nexus.yml -p nexus config --quiet &&
docker compose -f docker-compose-nexus.yml -p nexus up -d
docker compose -f docker-compose-nexus.yml -p nexus ps
```

## nexus

> [代码私库](https://help.sonatype.com/en/release-notes.html)

## 启动

```text
1. 端口：8081
2. http://localhost:8081
4. 数据物理机目录：./nexus/data (记得给权限  mkdir -p ./nexus/data && chown -R 200 ./nexus/data )
```

## 设置访问前缀

> -e NEXUS_CONTEXT=nexus

```yaml
    environment:                        # 设置环境变量,相当于docker run命令中的-e
      NEXUS_CONTEXT:nexus    # 设置 context
```

## 账户密码

（敏感参数已省略）

```shell
（敏感参数已省略）
```

### 查看启动日志

```shell
docker logs -f nexus
```

## 文档

https://example.invalid/omitted

## 数据迁移

> 测试过完全正常
1. 进入  docker-compose 和 data文件目录
2. 打包 上述目录数据
3. 迁移到别处
4. 重启启动dokcer-compose

## nginx

### nexus 主配置

```nginx
server {
    listen 443 ssl;
    server_name  _;
	ssl_certificate      /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.pem;
	ssl_certificate_key  /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.key;
    access_log   off;
    return       444;
}
server {
    listen   443 ssl;
    server_name  nexus.xx.com;
    ssl_certificate      /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.pem;
    ssl_certificate_key  /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.key;
    ssl_session_cache    shared:SSL:1m;
    ssl_session_timeout  5m;
    client_max_body_size 500M;
    ssl_ciphers  HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers   on;
		error_page 404 /404.html;
    location / {
        proxy_pass http://localhost:1100/;
        proxy_set_header REMOTE_ADDR $remote_addr;
        proxy_set_header   X-Forwarded-Proto https;
        proxy_set_header Host $http_host;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }

}
## http转向 https
server {
		listen       80;
		server_name  nexus.xx.com;
		#charset koi8-r;
		#access_log  logs/host.access.log  main;
		# error_page 404 /404.html;
		rewrite ^(.*) https://$server_name$1 permanent;
}


```

### nexus docker配置

```nginx
server {
    listen   1101 ssl;
    server_name  nexus.xx.com;
    ssl_certificate      /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.pem;
    ssl_certificate_key  /home/nginxconfig/https/nexus.xx.com_nginx/nexus.xx.com.key;
    ssl_session_cache    shared:SSL:1m;
    ssl_session_timeout  50m;
    client_max_body_size 5000M;
    ssl_ciphers  HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers   on;
	error_page 404 /404.html;
    location / {
        proxy_pass http://localhost:1102/;
        proxy_set_header REMOTE_ADDR $remote_addr;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Host $http_host;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

[返回容器目录](../README.md)
