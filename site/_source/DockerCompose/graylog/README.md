---
name: "Graylog"
category: "开发与运维"
summary: "日志采集与检索"
description: "用 Graylog 接收 GELF 和 Syslog 日志，MongoDB 保存配置，OpenSearch 存储和检索消息。"
---

# Graylog · 本机单节点

在本目录执行。首次启动使用空数据卷，不需要导入备份。MongoDB 和 OpenSearch 只接入独立的内部网络，未发布数据库端口。此示例关闭了 OpenSearch 安全插件，仅用于隔离的本地环境。

## [docker-compose-graylog.yml](docker-compose-graylog.yml)

### 使用前要改什么

| 要求 | 位置 | 怎么填 |
| --- | --- | --- |
| **必填** | `.env` 中的 `GRAYLOG_PASSWORD_SECRET` | 每套新实例单独生成随机密钥。保管好它，复用数据卷时必须沿用原值。 |
| **必填** | `.env` 中的 `GRAYLOG_ROOT_PASSWORD_SHA2` | 填管理员密码的 64 位十六进制 SHA-256 摘要。登录时用原密码。 |
| **按需修改** | `.env` 中的 `GRAYLOG_HTTP_EXTERNAL_URI` | 默认 `http://127.0.0.1:9000/`。换管理端口或使用反向代理时填写浏览器实际访问的完整地址，保留末尾的 `/`。 |
| **按需修改** | YAML 的 `ports` | 管理端用 9000，Syslog 用 1514，GELF 用 12201。端口冲突时改中间的宿主机端口，并同步修改访问地址或日志发送端。 |
| **保持默认** | `GRAYLOG_MONGODB_URI`、`GRAYLOG_ELASTICSEARCH_HOSTS` | 已指向本套服务的 `mongodb` 和 `opensearch`，无需填写宿主机 IP 或外部账号。 |

先检查 Docker 所在 Linux 内核的 `vm.max_map_count`，OpenSearch 需要至少 `262144`。Docker Desktop 用户需检查其 Linux 虚拟机。示例为 OpenSearch 分配 1 GiB JVM 堆，另需为其他服务和系统预留内存。

### 首次生成本地配置

在交互式终端执行一次，需要 Bash 和 OpenSSL。输入自选的管理员密码，命令只将密钥和摘要写入本目录的 `.env`。已有文件时会停止。请勿提交、分享该文件或包含完整变量值的 Compose 输出。

```sh
bash <<'SH'
set -euo pipefail
umask 077
set -C
if [ -e .env ]; then echo '已存在 .env，请保留原密钥并手动编辑。' >&2; exit 1; fi
read -r -s -p 'Graylog 管理员密码（输入隐藏）: ' password </dev/tty
echo
[ -n "$password" ] || { echo '密码不能为空' >&2; exit 1; }
secret=$(openssl rand -hex 48)
digest=$(printf '%s' "$password" | openssl dgst -sha256 | awk '{print $NF}')
printf 'GRAYLOG_PASSWORD_SECRET=%s\nGRAYLOG_ROOT_PASSWORD_SHA2=%s\n' "$secret" "$digest" > .env
SH
```

### 启动和验证

```sh
docker compose -f docker-compose-graylog.yml config --quiet &&
docker compose -f docker-compose-graylog.yml up -d
docker compose -f docker-compose-graylog.yml ps
curl -fsS http://127.0.0.1:9000/api/system/lbstatus
```

首次初始化索引需要一些时间。接口返回 `ALIVE` 后，打开 http://127.0.0.1:9000/ ，用 `admin` 和刚才输入的密码登录。若一直未就绪，运行 `docker compose -f docker-compose-graylog.yml logs --tail 80 opensearch graylog` 查看原因。

### 接收第一条日志

端口映射不会自动创建输入。进入 **System → Inputs**，选择 **GELF UDP**，点击 **Launch new input**，勾选 **Global**，自定义标题，绑定容器内的 `0.0.0.0` 和端口 `12201`。等状态变成 **RUNNING** 后，从宿主机发送一条模拟消息。

```sh
printf '%s' '{"version":"1.1","host":"local-demo","short_message":"graylog-local-check"}' | nc -u -w 1 127.0.0.1 12201
```

在 **Search** 中搜索 `"graylog-local-check"`，应看到来自 `local-demo` 的消息。使用 Syslog 或 GELF TCP 时，按发送端的协议另建对应输入。停止服务并保留数据卷可运行 `docker compose -f docker-compose-graylog.yml down`。

[返回容器目录](../README.md)
