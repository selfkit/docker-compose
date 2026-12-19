---
name: "Elasticsearch"
category: "数据存储"
summary: "全文检索"
description: "建立全文索引，检索文档和应用日志。"
variants:
  docker-compose-elasticsearch.yml:
    name: "单节点"
    description: "建立单节点索引和搜索服务，适合调试全文检索和日志查询。"
  docker-compose-elasticsearch-share.yml:
    name: "多节点与 Kibana"
    description: "部署两个搜索节点以及 Kibana 和 Cerebro，用于集群联调与可视化管理。"
---

# Elasticsearch · 操作指南

按是否需要 Kibana 和 Cerebro 选择入口。两个方案都使用 9200 和 9300 端口。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[Elasticsearch 启动检查](docker-compose-elasticsearch.ISSUES.md) · [依赖的服务 es7_01 未定义](docker-compose-elasticsearch-share.ISSUES.md)

## [docker-compose-elasticsearch-share.yml](docker-compose-elasticsearch-share.yml)

| 服务 | 端口映射 |
| --- | --- |
| `cerebro` | `19000:9000` |
| `elasticsearch` | `9200:9200`、`9300:9300` |
| `elasticsearch2` | 未发布宿主机端口 |
| `kibana` | `5601:5601` |

**启动前需处理** [依赖的服务 es7_01 未定义](docker-compose-elasticsearch-share.ISSUES.md)。

```sh
docker compose -f docker-compose-elasticsearch-share.yml -p elasticsearch config --quiet
```

## [docker-compose-elasticsearch.yml](docker-compose-elasticsearch.yml)

| 服务 | 端口映射 |
| --- | --- |
| `elasticsearch` | `${ES_PORT:-9200}:9200`、`${ES_TRANSPORT_PORT:-9300}:9300` |

```sh
docker compose -f docker-compose-elasticsearch.yml -p elasticsearch config --quiet &&
docker compose -f docker-compose-elasticsearch.yml -p elasticsearch up -d
docker compose -f docker-compose-elasticsearch.yml -p elasticsearch ps
```

## 多节点与 Kibana 入口

- 端口
    - es
        - 9200作为Http协议，主要用于外部通讯
        - 9300作为Tcp协议，jar之间就是通过tcp协议通讯
    - kibana
        - 5601 作为Http协议，主要用于外部通讯
- 访问地址
    - es: http://localhost:9200
    - kibana: http://localhost:5601
（敏感参数已省略）
    - es
（敏感参数已省略）
    - kibana
（敏感参数已省略）
- [curl 验证安装](https://support.huaweicloud.com/bestpractice-css/css_07_0032.html)
（敏感参数已省略）

[返回容器目录](../README.md)
