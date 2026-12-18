# Node-RED · 操作指南

通过 1880 端口打开流程编辑器，按流程需求核对其他对外端口。

## [docker-compose-node-red.yml](docker-compose-node-red.yml)

| 服务 | 端口映射 |
| --- | --- |
| `node-red` | `1880:1880`、`1883:1883`、`10502:10502` |

```sh
docker compose -f docker-compose-node-red.yml -p node-red config --quiet &&
docker compose -f docker-compose-node-red.yml -p node-red up -d
docker compose -f docker-compose-node-red.yml -p node-red ps
```

## 流程化物联网编程工具

### 官网

https://nodered.org/
https://example.invalid/

### github

https://github.com/node-red

## 特别注意

1. linux 请将 13，14行的注释打开后使用

## use docker

- 端口：
    - 1880 web地址
    - 1883 mqtt服务端口
    - 10502 modbus服务端口
- 访问：http://localhost:1880

## 文档

（敏感参数已省略）

（敏感参数已省略）

（敏感参数已省略）

### [Node-RED资料](https://bbs.iobroker.cn/t/topic/1165)

### [我的语雀](https://example.invalid/omitted)

[返回容器目录](../README.md)
