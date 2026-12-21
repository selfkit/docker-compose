---
name: "Nuxt / Nitro"
category: "开发与运维"
summary: "运行 Node.js 服务端构建产物"
description: "用 Node.js 22 启动 Nuxt 或 Nitro 的服务端构建产物，在本机预览页面和服务端路由。"
---

# Nuxt / Nitro · 操作指南

在本目录执行。此模板只提供运行环境，应用代码、静态资源和接口配置均由使用者准备。

## [docker-compose-nuxt.yml](docker-compose-nuxt.yml)

### 使用前要改什么

| 要求 | 位置 | 怎么处理 |
| --- | --- | --- |
| **必备** | `./.output/` | 放入自己应用的完整 Node 服务端构建产物，入口必须是 `./.output/server/index.mjs`。保留同级的 `public/` 等目录。仅有静态 HTML 的项目可用 [Nginx](../nginx/README.md)。 |
| **必须核对** | 应用的 API 地址、回调地址和凭据 | 构建前改为自己的本地服务或桩地址，已写入前端包的值需要重新构建。密钥只在服务端运行时注入，不能写入公开变量、静态文件或 YAML。 |
| **按需修改** | `web.environment` 和本地 `.env` | 如果应用读取运行时变量，按实际变量名显式传入。下方示例中的变量名和 `REPLACE_ME` 都要按应用替换。 |
| **按需修改** | `web.ports` | 默认仅本机可访问。若 3010 被占用，修改 `127.0.0.1:3010:3000` 中间的 3010。容器端口要与 `NITRO_PORT` 一致。 |

例如，应用使用 `NUXT_API_TOKEN` 时，在本地 `.env` 写入 `NUXT_API_TOKEN=REPLACE_ME`，把占位符替换为自己的值，再在已有的 `web.environment` 下追加这一行。无需该变量的应用跳过此步骤。

```yaml
NUXT_API_TOKEN: "${NUXT_API_TOKEN:?请在本地 .env 设置服务端令牌}"
```

### 启动和验证

```sh
test -f .output/server/index.mjs &&
docker compose -f docker-compose-nuxt.yml config --quiet &&
docker compose -f docker-compose-nuxt.yml up -d
docker compose -f docker-compose-nuxt.yml ps
```

打开 http://127.0.0.1:3010/ 或应用实际提供的路由，确认页面和静态资源均能加载。若容器退出，运行 `docker compose -f docker-compose-nuxt.yml logs --tail 50 web` 检查入口和依赖。停止时运行 `docker compose -f docker-compose-nuxt.yml down`。

[返回容器目录](../README.md)
