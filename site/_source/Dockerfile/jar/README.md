---
name: "Java 17 运行时"
category: "应用运行环境"
summary: "运行 JAR 包"
description: "给已有 JAR 包提供 Java 17 运行环境。启动时需要把应用挂载到 /app/app.jar。"
---

# Java 17 应用运行镜像

入口从 `/app` 运行 `app.jar`。构建文件未复制业务 JAR，运行时需提供 `/app/app.jar`。挂载方式见 [Java 容器操作指南](../../DockerCompose/jar/README.md)。

[查看 Dockerfile](Dockerfile) · [构建问题](../ISSUES.md) · [镜像目录](../README.md)

> https://example.invalid/omitted

## 验证 JAR、时区和编码

[通用 JAR 镜像案例](https://www.yuque.com/tanning/mbquef/fvva5ier9czdhgf8)把应用与 Java 运行时分开交付。在当前目录构建后，以下命令假设可执行包就在当前目录。示例覆盖原有堆参数，避免默认 `-Xmn1024m` 与最大堆大小相同。

```sh
docker build -t local/jar:17 . &&
docker run --rm --mount "type=bind,src=$PWD/app.jar,dst=/app/app.jar,readonly" \
  -e JAVA_OPTS="-Xms128m -Xmx512m" local/jar:17
```

若提示 `Unable to access jarfile`，核对源文件是否存在、可读。当前 Dockerfile 用单引号写入 `'$TZ'`，因此 `/etc/timezone` 可能只有字面量。核对 `/etc/localtime` 指向和应用日志，参见[时区与编码检查](../../KnowledgeBase/实战手册/安装与启动/容器运行检查.md)。

## 打包

`docker build -t tannnn/common-jar-image:0.0.1 .`

### 指定架构 linux/amd64

`docker build -t tannnn/common-jar-image:0.0.1 . --platform linux/amd64`

### 指定架构 linux/arm64/v8

`docker build -t tannnn/common-jar-image:0.0.1 . --platform linux/arm64/v8`

### 多平台

`docker  build --platform linux/amd64,linux/arm64/v8 -t tannnn/common-jar-image:0.0.3.2 .`

## 拉包

### 拉取默认

`docker pull tannnn/common-jar-image:0.0.1`

### 拉取特定平台的镜像

`docker pull --platform linux/arm64 tannnn/common-jar-image:0.0.1`

## 容器特定参数

- `JAVA_OPTS` jvm 配置信息
- `JAVA_OPTS_ENCODING` 编码格式
- `PARAMS` spring boot 配置信息

### jar application.yaml docker env 参考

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

示例如下：

```yaml
# docker-compose -f docker-compose-jar.yml -p papercitations up -d
networks:
  sunway-network:
    name: sunway-network
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.4.0/24
          gateway: 172.20.4.1


services:
  pSearch: # 可以用来docker内部通信 http://myjar:8080
    image: tannnn/common-jar-image:0.0.3
    container_name: pSearch # 容器名
    privileged: true # 权限
    restart: unless-stopped # 启动出错后会自行重启，docker重启会跟随重启，用户主动停止就不会在启动了
    volumes: # 如果这样挂载，必须在./jar中准备齐全，要不然会导致容器文件配破环
      - "./jar/logs:/app/logs"
      - "./jar/imicams-service-search-0.0.1-SNAPSHOT.jar:/app/app.jar"
      - "./jar/lib:/app/lib"
      - "./jar/resources:/app/resources"
    environment:
      # README.md#docker env
      CONFIG_ENV: prod
      FILE_MAX_SIZE: 500MB
      FILE_MAX_REQUEST: 500MB
      REDIS_DB: ${REDIS_DB:-3}
      REDIS_HOST: ${REDIS_HOST:-127.0.0.1}
      REDIS_PORT: ${REDIS_PORT:-6378}
（敏感参数已省略）
      MYSQL_UNM: ${MYSQL_UNM:-root}
      MYSQL_URL: ${MYSQL_URL:-127.0.0.1:3306}
      MYSQL_DB: ${MYSQL_DB:-db_papercitations_search}
      ES_URIS: ${ES_URIS:-127.0.0.1:9302}
      ES_USERNAME: ${ES_USERNAME:-elastic}
（敏感参数已省略）
      DOC_USERNAME: sunway
      JAVA_OPTS: "-Xms512m  -Xmx1024m -Xmn1024m -XX:+UseParallelGC -XX:+UseParallelOldGC"
      JAVA_OPTS_ENCODING: " -Dfile.encoding=UTF-8 "
      PARAMS: "--knife4j.enable=false --springdoc.swagger-ui.enabled=false --springdoc.api-docs.enabled=false"
    ports:
      - ${APP_PORT:-9502}:9502
    networks:
      - sunway-network

```
