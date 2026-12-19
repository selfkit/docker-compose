# OpenResty 重载、权限与大文件传输故障

在本目录执行，项目名和服务名沿用[启动说明](README.md)。

```sh
gateway() { docker compose -f docker-compose-nginx.yml -p nginx "$@"; }
gateway ps -a
gateway logs --tail 100 openresty
gateway exec openresty openresty -t
```

## 重载提示 invalid PID number

如果容器已退出，先读启动日志，检查挂载的主配置是否存在。运行中用 `gateway top openresty` 找 master 进程及启动参数。用 `gateway exec openresty openresty -T` 核对实际加载的配置、`pid` 和 `include`。输出可能包含内部地址和密钥，避免直接外发。

主进程若指定了 `-p` 或 `-c`，校验和重载时要使用相同参数。确认 master 在运行且 PID 路径一致后，默认启动方式可用以下命令。不要手工填写 PID。

```sh
gateway exec openresty openresty -t && gateway exec openresty openresty -s reload
```

## open() failed (13: Permission denied)

[静态页读取失败](https://www.yuque.com/tanning/mbquef/udwmf4kei648t3gh)时先看日志给出的绝对路径。`./htmldef` 对应 `/usr/local/openresty/nginx/html`，`./htmlcust` 对应另一目录 `/usr/local/openresty/nginx/htmlcust`。用 `gateway top openresty` 确认 worker 用户，检查每级父目录的执行权限和目标文件的读取权限。只授权实际需要的目录和文件，保留非特权 worker。再请求同一个文件，核对状态码和正文。

## 上传返回 413，下载中途断开

| 线索 | 检查与处理 |
| --- | --- |
| `client intended to send too large body` | 确认哪一层返回 413，按业务总请求大小在上传 location 配置 `client_max_body_size`，同时核对上游限制 |
| `client_body_temp` 写入失败 | 请求体超过内存缓冲后可能落盘。检查 `client_body_temp_path` 所在分区和 worker 写权限 |
| `proxy_temp` 写入失败 | 响应缓冲可能落盘。核对 `proxy_temp_path`，流式接口可单独评估 `proxy_buffering off;` 对上游连接时长的影响 |

用 `gateway exec openresty df -h` 和 `gateway exec openresty df -i` 分别检查容量与 inode。单独的 buffered to a temporary file 警告不能证明传输失败。用同一文件复测上传状态、下载字节数和校验值。详见[临时文件案例](https://www.yuque.com/tanning/mbquef/bxgz6xn4szpvhqy9)及 [502 与 504 对照](../../KnowledgeBase/实战手册/现场排障/Nginx网关异常.md)。

[返回操作文档](README.md)
