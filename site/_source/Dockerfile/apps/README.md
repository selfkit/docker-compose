---
name: "Java 17 + OpenResty"
category: "应用运行环境"
summary: "前后端一体部署"
description: "将前端站点和 Java 17 接口打进同一镜像，用 Supervisor 管理进程。"
---

# Java 17 与 OpenResty 联合镜像

构建上下文需要 `config/`、静态站点 `site/` 和后端 `api/`。检查 `api/lib/`、`api/resources/` 与 `api/api-1.0-SNAPSHOT.jar`，容器使用 Supervisor 启动。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

## 环境

1. nginx：openresty/192.0.2.2
2. java ： jdk17

## 打包

`docker build -t tannnn/apps:0.0.1 .`

### 指定架构 linux/amd64

`docker build -t tannnn/apps:0.0.1 . --platform linux/amd64`

### 指定架构 linux/arm64/v8

`docker build -t tannnn/apps:0.0.1 . --platform linux/arm64/v8`

### 多平台

`docker  build --platform linux/amd64,linux/arm64/v8 -t tannnn/apps:0.0.1 .`

## 拉包

### 拉取默认

`docker pull tannnn/apps:0.0.1`

### 拉取特定平台的镜像

`docker pull --platform linux/arm64 tannnn/apps:0.0.1`

## jar环境设置

1. docker启动的时候设置 -e 配置文件里的占位变量=value, 示例如下
> 请手动在配置文件中设置环境变量，这样才能让docker env 生效

```yaml
spring:
  data:
    redis:
      database: 6
      host: ${REDIS_HOST:127.0.0.1}
      port: ${REDIS_PORT:6379}
（敏感参数已省略）
```

```docker
-e REDIS_HOST=192.0.2.2 -e REDIS_PORT=6378
```

2. jar application.yaml docker env 参考

|属性| 说明       | 参考值            |
|---|----------|----------------|
|CONFIG_ENV| 配置文件选择   | dev            |
|FILE_MAX_SIZE| 单个文件大小   | 500MB          |
|FILE_MAX_REQUEST| 总上传的文件大小 | 500MB          |
|REDIS_DB| redis库   | 2              |
|REDIS_HOST| redis地址  | 127.0.0.1      |
|REDIS_PORT| redis端口  | 3306           |
（敏感参数已省略）
|MYSQL_URL| 数据库地址    | 127.0.0.1:3306 |
|MYSQL_DB| 数据库名     | db_test        |
|ES_URIS| es地址     | 127.0.0.1:9200 |
（敏感参数已省略）
|CHAR_KEY| ai模型key  | key            |
|CHAR_MODEL| ai模型名    | glm-4-flash    |
（敏感参数已省略）

```yaml
spring:
  profiles:
    active: ${CONFIG_ENV:dev}
  servlet:
    multipart:
      # 启用限制，默认启用的这里写是为了后面要改知道
      enabled: true
      # 单个文件大小
      max-file-size: ${FILE_MAX_SIZE:500MB}
      # 总上传的文件大小
      max-request-size: ${FILE_MAX_REQUEST:500MB}
  data:
    redis:
      database: ${REDIS_DB:6}
      host: ${REDIS_HOST:192.0.2.2}
      port: ${REDIS_PORT:6379}
（敏感参数已省略）

  datasource:
（敏感参数已省略）
    username: ${MYSQL_UNM:root}
    #    driver-class-name: com.mysql.cj.jdbc.Driver
（敏感参数已省略）
    driver-class-name: com.p6spy.engine.spy.P6SpyDriver
（敏感参数已省略）
  elasticsearch:
    uris: ${ES_URIS:192.0.2.2:9200}
    username: ${ES_USERNAME:elastic}
（敏感参数已省略）
# 接口文档排序
knife4j:
  enable: true
  basic:
    enable: true
（敏感参数已省略）
    username: ${DOC_USERNAME:doc}


```

3. docker-compose 参考

```yaml
# docker-compose -f docker-compose-apps.yml -p apps up -d
version: '3'
services:
  rdpi:
    image: tannnn/apps:0.0.1
    container_name: apps # 容器名
    privileged: true # 权限
    restart: unless-stopped # 启动出错后会自行重启，docker重启会跟随重启，用户主动停止就不会在启动了
    volumes:
      - "./jar/logs:/app/logs"
      - "./web/logs:/usr/local/openresty/nginx/logs"
      - "./conf/:/etc/nginx/conf.d/" # 注意如果映射了这个，需要准备源文件到./conf目录下噢，因为容器内的数据会被同步掉
（敏感参数已省略）
      - "./https:/usr/local/openresty/https"
    environment:
      # README.md#docker env
      CONFIG_ENV: dev
      FILE_MAX_SIZE: 500MB
      FILE_MAX_REQUEST: 500MB
      REDIS_DB: 2
      REDIS_HOST: 127.0.0.1
      REDIS_PORT: 6379
（敏感参数已省略）
      MYSQL_UNM: ${MYSQL_UNM:-root}
      MYSQL_URL: 127.0.0.1:3306
      MYSQL_DB: db_test
      ES_URIS: 127.0.0.1:9200
      ES_USERNAME: elastic
（敏感参数已省略）
      CHAR_KEY: key
      CHAR_MODEL: glm-4-flash
（敏感参数已省略）
      DOC_USERNAME: doc
    ports:
      - "7811:7811"
#      - "180:80"
      - "1443:443"
      - ${PANEL_APP_PORT_HTTP:-180}:80

```

## 容器特定参数

- `JAVA_OPTS` 设置 JVM 启动参数。
- `PARAMS` 补充 Spring Boot 启动参数。

示例如下：

```yaml
services:
  rdpi:
    environment:
（敏感参数已省略）
               --spring.datasource.username=root
（敏感参数已省略）
               --spring.profiles.active=prod"
      JAVA_OPTS: "-Xms512m  -Xmx1024m -Xmn1024m -XX:+UseParallelGC -XX:+UseParallelOldGC  -Dfile.encoding=UTF-8"
```
