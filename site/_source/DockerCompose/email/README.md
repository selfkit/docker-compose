---
name: "PMail"
category: "网络与网关"
summary: "邮件服务"
description: "搭建邮件收发服务，使用前需核对域名解析、证书和端口。"
---

# 邮件服务 · 操作指南

启动前先核对域名解析、邮件端口和证书，发送测试邮件后再配置客户端。

## [docker-compose-email.yml](docker-compose-email.yml)

| 服务 | 端口映射 |
| --- | --- |
| `email` | `25:25`、`80:80`、`443:443`、`110:110`、`465:465`、`995:995`、`993:993` |

```sh
docker compose -f docker-compose-email.yml -p email config --quiet &&
docker compose -f docker-compose-email.yml -p email up -d
docker compose -f docker-compose-email.yml -p email ps
```

## 介绍

个人域名邮箱服务器

## use docker

### docker compose

```shell

```

### docker

```shell
（敏感参数已省略）
```

## 配置注意

1. 设置sqlite存储位置的时候请设置`/work/config`

## ps

### 邮箱得分测试

邮箱测试服务(比如https://www.mail-tester.com/)进行邮件得分检测，避免自己某些步骤漏配，导致发件进对方垃圾箱

### 配置文件说明

```json
{
  "logLevel": "info", //日志输出级别
  "domain": "domain.com", // 你的域名
  "webDomain": "mail.domain.com", // web域名
（敏感参数已省略）
  "sslType": "0", // ssl证书更新模式，0自动，HTTP模式，1手动、2自动，DNS模式
  "SSLPrivateKeyPath": "config/ssl/private.key", // ssl 证书地址
  "SSLPublicKeyPath": "config/ssl/public.crt", // ssl 证书地址
  "dbDSN": "./config/pmail.db", // 数据库连接DSN
  "dbType": "sqlite", //数据库类型，支持sqlite 和 mysql
  "httpsEnabled": 0, // web后台是否启用https 0默认（启用），1启用，2不启用
  "spamFilterLevel": 0,// 垃圾邮件过滤级别，0不过滤、1 spf dkim 校验均失败时过滤，2 spf校验不通过时过滤
  "httpPort": 80, // http 端口 . 默认 80
  "httpsPort": 443, // https 端口 . 默认 443
  "isInit": true // 为false的时候会进入安装引导流程
}
```

### 第三方邮件客户端配置

- POP3地址： `pop.example.com`

- POP3端口： 110/995(SSL)

- SMTP地址： `smtp.example.com`

- SMTP端口： 25/465(SSL)

- IMAP地址： `imap.example.com`

- IMAP端口： 993(SSL)

### 需要配置的域名

- email.xx.cn
- smtp.xx.cn
- imap.xx.cn
- pop.xx.cn

## Docs

### github

（敏感参数已省略）

### package

（敏感参数已省略）

[返回容器目录](../README.md)
