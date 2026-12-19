---
name: "Java 8 + OpenResty"
category: "应用运行环境"
summary: "旧版 Java 与 Web 环境"
description: "把 JDK 8 和 OpenResty 装在同一镜像里，适合维护 CentOS 7 老项目。默认启动 Nginx，Java 应用需要另外启动。"
---

# CentOS 7、JDK 8 与 OpenResty

准备 `jdk-8u391-linux-x64.tar.gz`、`nginx/openresty.repo`、`nginx/html/` 和 `nginx/conf/`。当前 JDK 压缩包针对 x64，原 ARM 构建命令需搭配对应架构的安装包。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 环境

centos： 7.6.1810
nginx：openresty/192.0.2.4
java ： jdk1.8.0_391
size:  ≈3G
Docker

## 打包

```sh
docker build -t tan/test:0.0.1 .
```

### 指定架构 linux/amd64

```sh
docker build -t tan/test:0.0.1 . --platform linux/amd64
```

### 指定架构 linux/arm64/v8

```sh
docker build -t tan/test:0.0.1 . --platform linux/arm64/v8
```

## nginx

### 路径

安装路径：/usr/local/openresty/nginx/html
配置文件存放路径：  /app/nginx/conf.d/

### nginx.conf

```nginx

#user  nobody;
worker_processes  1;

#error_log  logs/error.log;
#error_log  logs/error.log  notice;
#error_log  logs/error.log  info;

#pid        logs/nginx.pid;


events {
    worker_connections  1024;
}


http {
    include       mime.types;
    default_type  application/octet-stream;

    #log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
    #                  '$status $body_bytes_sent "$http_referer" '
    #                  '"$http_user_agent" "$http_x_forwarded_for"';

    #access_log  logs/access.log  main;

    sendfile        on;
    #tcp_nopush     on;
	server_tokens       off;
    #keepalive_timeout  0;
    keepalive_timeout  65;

    #gzip  on;

    # 导入其他配置文件
    include /app/nginx/conf.d/*.conf;

}

```

### nginx.def.conf

```nginx
server {
        listen       80;
        server_name  localhost;

        #charset koi8-r;

        #access_log  logs/host.access.log  main;

        location / {
            root   html;
            index  index.html index.htm;
        }

        #error_page  404              /404.html;

        # redirect server error pages to the static page /50x.html
        #
        error_page   500 502 503 504  /50x.html;
        location = /50x.html {
            root   html;
        }

        # proxy the PHP scripts to Apache listening on 127.0.0.1:80
        #
        #location ~ \.php$ {
        #    proxy_pass   http://127.0.0.1;
        #}

        # pass the PHP scripts to FastCGI server listening on 127.0.0.1:9000
        #
        #location ~ \.php$ {
        #    root           html;
        #    fastcgi_pass   127.0.0.1:9000;
        #    fastcgi_index  index.php;
        #    fastcgi_param  SCRIPT_FILENAME  /scripts$fastcgi_script_name;
        #    include        fastcgi_params;
        #}

        # deny access to .htaccess files, if Apache's document root
        # concurs with nginx's one
        #
        #location ~ /\.ht {
        #    deny  all;
        #}
    }


    # another virtual host using mix of IP-, name-, and port-based configuration
    #
    #server {
    #    listen       8000;
    #    listen       somename:8080;
    #    server_name  somename  alias  another.alias;

    #    location / {
    #        root   html;
    #        index  index.html index.htm;
    #    }
    #}


    # HTTPS server
    #
    #server {
    #    listen       443 ssl;
    #    server_name  localhost;

    #    ssl_certificate      cert.pem;
    #    ssl_certificate_key  cert.key;

    #    ssl_session_cache    shared:SSL:1m;
    #    ssl_session_timeout  5m;

    #    ssl_ciphers  HIGH:!aNULL:!MD5;
    #    ssl_prefer_server_ciphers  on;

    #    location / {
    #        root   html;
    #        index  index.html index.htm;
    #    }
    #}
```

### 50x.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta content="text/html;charset=utf-8" http-equiv="Content-Type">
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
  <title>Error</title>
 </head>
<body>
	<div>Error</div>
</body>
</html>
```

### index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta content="text/html;charset=utf-8" http-equiv="Content-Type">
  <meta charset="UTF-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"/>
  <title>Welcome to nginx!</title>
</head>
<body>
	<div>Welcome to nginx!</div>
</body>
</html>

```

## java 路径

1. 安装路径 /usr/local/java
