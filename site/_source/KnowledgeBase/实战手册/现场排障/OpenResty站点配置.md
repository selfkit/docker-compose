# OpenResty 站点配置与验收

以下路径对应 [docker-compose-nginx.yml](../../../DockerCompose/nginx/docker-compose-nginx.yml)。先按[操作指南](../../../DockerCompose/nginx/README.md)准备挂载。在 1Panel 管理的环境中，先检查面板生成的 server 和 include 位置，仅在对应扩展位置添加指令，避免重复定义同名站点。

## 拆分主配置和站点文件

把以下指令放在 `./mconf/nginx.conf` 已有的 `http` 块中，确保相同目录只引入一次。`map` 放在引用它的站点之前。

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}
log_format site '$remote_addr [$time_local] "$request_method $uri" '
                '$status $body_bytes_sent $request_time $upstream_response_time $upstream_cache_status';
include /etc/nginx/conf.d/*.conf;
```

参考 [Docker 部署](https://www.yuque.com/tanning/mbquef/uv0agf) · [拆分多个 conf](https://www.yuque.com/tanning/mbquef/qt2hi6) · [1Panel 配置](https://www.yuque.com/tanning/mbquef/gf3eku2oxysgmk4q) · [常用配置](https://www.yuque.com/tanning/mbquef/rbffocuvcyf2w59c)

## SPA 刷新 404，接口却返回首页

在 `./conf/app.conf` 放入站点配置。将前端构建产物放入 `./htmldef/`，确保存在 `index.html`。替换示例域名和服务名，先让 [api 与网关网络互通](../编排与网络/服务互访与端口.md)。没有对应上游时先移除代理段。

```nginx
server {
    listen 80;
    server_name app.example.com;
    root /usr/local/openresty/nginx/html;
    access_log /usr/local/openresty/nginx/logs/app.access.log site;
    error_log /usr/local/openresty/nginx/logs/app.error.log warn;

    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Content-Security-Policy-Report-Only "default-src 'self'; object-src 'none'" always;

    location = /.env { return 404; }
    location ^~ /.git/ { return 404; }
    location ^~ /assets/ { try_files $uri =404; }
    location = /index.html { try_files $uri =404; }
    location / { try_files $uri $uri/ /index.html; }

    location ^~ /api/ {
        proxy_pass http://api:9009/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    location ^~ /ws/ {
        proxy_pass http://api:9009;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
    }
}
```

按[校验与重载步骤](../../../DockerCompose/nginx/docker-compose-nginx.ISSUES.md)应用。把下面路径换成实际前端路由和健康检查接口。

```sh
curl -i -H 'Host: app.example.com' http://127.0.0.1/orders/42
curl -i -H 'Host: app.example.com' http://127.0.0.1/assets/missing.js
curl -i -H 'Host: app.example.com' http://127.0.0.1/api/health
```

依次应得到应用入口、404 和后端健康响应。`/api/health` 在此配置中变为 `/health`，若后端需要原路径，删除 `proxy_pass` 地址末尾的斜杠。WebSocket 保留 `/ws/`，HTTPS 页面使用 `wss://`，在开发者工具中确认握手为 101。

`=` 仅匹配指定路径，`^~` 命中最长前缀后跳过正则。敏感文件应留在站点根目录外。上面的 CSP 只在浏览器报告违规，观察控制台并调整允许来源后再改成 `Content-Security-Policy`。防止脚本注入仍需按输出上下文编码用户输入。

[SPA 路由](https://www.yuque.com/tanning/mbquef/kg2lueqccacbu55r) · [禁止访问](https://www.yuque.com/tanning/mbquef/wp1b5cqnif5hhlsc) · [脚本防护](https://www.yuque.com/tanning/mbquef/egol19wpck7m3co9) · [WebSocket](https://www.yuque.com/tanning/mbquef/mbcgixgixac1fkor) · [Nginx 握手说明](https://nginx.org/en/docs/http/websocket.html)

## Nacos、Apollo 和第三方接口路径

| 目标 | 代理方式 | 验收 |
| --- | --- | --- |
| [Nacos](https://www.yuque.com/tanning/mbquef/tx9zw6wlp4c4lr57) | 上游若在 8848 提供 `/nacos/`，使用 `location /nacos/ { proxy_pass http://nacos:8848; }` | 检查控制台资源路径。客户端所需的其他协议端口单独核对 |
| [Apollo Portal](https://www.yuque.com/tanning/mbquef/pxn5pntn7ezkgrpi) | 先让 Portal 使用 `-Dserver.servlet.context-path=/apollo`，再用 `location /apollo/ { proxy_pass http://portal:8070; }` | 登录后的 Location 和静态资源均保留前缀 |
| [Apifox Mock](https://www.yuque.com/tanning/mbquef/tvyixesspzowboqa) | 将本地 `/mock/` 前缀替换成目标项目的固定路径 | 与直接请求同一测试接口对比状态码和响应体 |

管理界面只通过受控入口提供。[转发第三方接口](https://www.yuque.com/tanning/mbquef/kl4vav63y8c9gxmu)时固定目标域名和路径。以下片段仅适用于已限制调用方的测试站点，先确认镜像中 CA 文件路径。公开接口还需按业务限制方法和访问权限。

```nginx
location ^~ /mock/ {
    proxy_pass https://mock.example.com/project/;
    proxy_ssl_server_name on;
    proxy_ssl_verify on;
    proxy_ssl_trusted_certificate /etc/ssl/certs/ca-certificates.crt;
    proxy_set_header Host $proxy_host;
    proxy_set_header Authorization "";
    proxy_set_header Cookie "";
}
```

## Certbot 验证路径与 HTTPS 跳转

宿主机 Nginx 可用 Certbot 的 Nginx 插件。容器场景可让宿主机 Certbot 使用 webroot。先确认域名解析和公网 80 端口，在 HTTP 站点增加以下例外，避免把验证请求送进 SPA。

```nginx
location ^~ /.well-known/acme-challenge/ {
    root /usr/local/openresty/nginx/html;
    try_files $uri =404;
}
```

1. 在 `./htmldef/.well-known/acme-challenge/` 放入测试文件，从外网检查相同路径返回文件原文。
2. 在 Compose 目录执行 `sudo certbot certonly --webroot -w "$PWD/htmldef" -d app.example.com`，域名换成实际值。
3. 配置 443 站点。在当前挂载中，`./https/app/fullchain.pem` 和 `privkey.pem` 对应容器 `/usr/local/openresty/https/app/` 下的同名文件，分别用于 `ssl_certificate` 和 `ssl_certificate_key`。部署时复制真实内容，限制私钥读取权限，避免复制指向容器外的软链接。私钥不得提交到仓库。
4. 验证 HTTPS 后，将应用路由放到 443 站点，80 站点只保留验证路径和 `location / { return 301 https://app.example.com$request_uri; }`。用 `certbot renew --dry-run` 检查续期流程。另行测试部署钩子能更新两份文件、校验并重载网关，最后核对线上证书到期日。

[Certbot 笔记](https://www.yuque.com/tanning/mbquef/cbma2n7zq38g4xqz) · [跳转与验证例外](https://www.yuque.com/tanning/mbquef/tnwhxga1kdgi9fei) · [Certbot webroot 与续期](https://eff-certbot.readthedocs.io/en/stable/using.html)

## 日志、访问量与缓存

上面的 [分站日志](https://www.yuque.com/tanning/mbquef/vpxbuicda6xh3mfr) 落在 `./log/`。按同一个统计时段筛选日志后，可以先检查成功的首页请求量。

```sh
awk '$4 == "\"GET" && $5 == "/\"" && $6 == 200 {n++} END {print n+0}' ./log/app.access.log
```

[PV 和 UV](https://www.yuque.com/tanning/mbquef/wpuh0brfi6qzmp7v) 的口径要分开。首页请求数会漏掉 SPA 内部导航，也包含爬虫。统计页面浏览应记录路由变化，独立访客按约定时段和合规访客标识去重，共享出口 IP 无法精确代表人数。

[更新后仍是旧内容](https://www.yuque.com/tanning/mbquef/god6hmcrybnvikvw)时，比较源站、网关和浏览器响应的 ETag、Age、Cache-Control。查看日志末列，`HIT` 说明命中了代理缓存，`-` 时先从 `openresty -T` 确认是否启用了 `proxy_cache`。重载配置不会清空磁盘缓存。优先更新带内容哈希的静态文件名，或使用已配置的定向失效机制。避免删除整个缓存目录。参考 [Nginx 代理模块](https://nginx.org/en/docs/http/ngx_http_proxy_module.html)。
