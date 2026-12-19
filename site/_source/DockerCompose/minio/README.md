---
name: "MinIO"
category: "数据存储"
summary: "对象存储"
description: "搭建兼容 S3 的对象存储，为应用保存图片、附件和备份。"
---

# MinIO 对象存储 · 操作指南

区分对象存储 API 与管理控制台，客户端应使用 API 端口。

## [docker-compose-minio-2021.yml](docker-compose-minio-2021.yml)

| 服务 | 端口映射 |
| --- | --- |
| `minio` | `9100:9100`、`9000:9000` |

```sh
docker compose -f docker-compose-minio-2021.yml -p minio config --quiet &&
docker compose -f docker-compose-minio-2021.yml -p minio up -d
docker compose -f docker-compose-minio-2021.yml -p minio ps
```

## minio

> API 端口为 9000，控制台端口为 9100
> console: http://localhost:9100/
（敏感参数已省略）
> 文件访问地址(代理地址): http://localhost:9000/

## Docker run Minio

```shell
# 注： 需先将容器中的data、minio、config三个目录的内容拷贝到宿主机中再做映射处理！！！

（敏感参数已省略）
```

[返回容器目录](../README.md)
