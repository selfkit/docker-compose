# Nginx 502 和 504，先看错误发生在哪一步

排查网关异常时先取一条失败请求的时间、域名和路径，到**实际返回错误的代理**找同一时刻的日志。浏览器前面如果还有 CDN、负载均衡器或另一层代理，要逐层核对。

## 三次请求的真实对照

本次在隔离容器里用 Nginx 1.27.5 做了三种对照。代理读取超时设为 1 秒，所有上游都在容器内部。下表保留实际测得的秒数，不能据此推断生产环境的超时阈值。

| 场景 | 响应 | 建连时间 | 收到响应头 | 上游总耗时 |
| --- | --- | --- | --- | --- |
| 目标端口没有监听 | 502 | `-` | `-` | 0.001 |
| TCP 已接通，上游一直不回响应头 | 504 | 0.001 | `-` | 1.006 |
| 上游立即正常响应 | 200 | 0.000 | 0.000 | 0.000 |

两次失败的错误日志分别出现以下片段。

```text
connect() failed (111: Connection refused) while connecting to upstream
upstream timed out (110: Operation timed out) while reading response header from upstream
```

第一条请求没能建立连接。第二条在 1 毫秒内已经连通，等待响应头耗尽了余下的时间。这时单纯调大连接超时没有帮助。

## 在自己的环境里怎么查

[仓库 OpenResty 配置](../../../DockerCompose/nginx/docker-compose-nginx.yml)的服务名是 `openresty`，容器名为 `nginx`。以下在该配置目录运行，先确认实际日志写向哪里。

```sh
docker logs --timestamps --since 15m --tail 100 nginx 2>&1
docker exec nginx nginx -t
docker exec nginx nginx -T 2>&1 | grep -E 'error_log|access_log|upstream |proxy_pass|proxy_(connect|read)_timeout'
```

若用的是 OpenResty 命令，换成镜像实际使用的可执行文件及启动参数。`-T` 会读取并输出配置文件，注意过滤敏感内容。磁盘配置通过测试后还需确认运行中的主进程成功加载过该版本。[Nginx 命令参数](https://nginx.org/en/docs/switches.html) · [原始 PID 重载问题](../../../DockerCompose/nginx/docker-compose-nginx.ISSUES.md)

若错误日志写在绑定目录，检查对应的 `./log`。记录日志里的 `upstream:` 实际地址。用代理所在网络中已有的客户端，按实际协议、Host 和上游路径直接请求一个只读接口。以下假设服务名为 `api`、容器端口为 8080。

```sh
curl -sS --connect-timeout 3 --max-time 10 -o /dev/null \
  -w 'http=%{http_code} connect=%{time_connect} first_byte=%{time_starttransfer} total=%{time_total}\n' \
  http://api:8080/health
```

| 现场关键词 | 排查和处理 |
| --- | --- |
| `host not found in upstream` | 查代理和服务是否共用网络、名称是否能解析。容器重建后比对当前地址和日志里的上游地址 |
| `Connection refused` | 对照进程监听端口、容器端口和启动日志。代理容器的 `127.0.0.1` 通常只指向自身 |
| `while connecting to upstream` 且超时 | 从代理所在网络查路由、过滤规则及目标端的连接队列 |
| `while reading response header` | 用同一时间或请求 ID 查应用工作线程、连接池等待、数据库查询及外部调用 |
| `upstream prematurely closed connection` | 对齐上游进程退出、滚动更新、协议错配及应用主动中断的时间 |

## 间歇性故障要补哪些字段

如果现有访问日志只有状态码，可把下面的格式放到 `http` 块，按现有日志策略选择输出位置。先测试配置并按正常变更流程加载。示例不记录查询参数。

```nginx
log_format timing '$time_iso8601 $request_method $uri status=$status '
                  'addr=$upstream_addr us=$upstream_status '
                  'connect=$upstream_connect_time header=$upstream_header_time '
                  'total=$upstream_response_time request=$request_time';
access_log logs/timing.log timing;
```

[上游计时字段](https://nginx.org/en/docs/http/ngx_http_upstream_module.html#variables)是不同阶段的累计值，不要相加。发生重试时按地址和状态顺序逐个对照。`proxy_read_timeout` 限制的是[两次读取之间的等待](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_read_timeout)，流式接口尤其要检查长时间无数据的区间。

**复测**用原域名和原请求再走网关。健康接口正常时仍要测受影响的业务路径，确认状态码、响应内容和耗时都恢复。

[返回故障速查](../故障速查.md)
