# Compose Dock · Docker 速查台设计稿

**评审版 V2**　[打开交互原型](index.html) · [桌面预览](desktop.png) · [手机端生成草稿](assistant.png)

用浏览器直接打开同目录的 `index.html` 即可，无需安装 Jekyll。GitHub 文件页只能看源码，可先看下方截图。原型内置 12 条手选样例，支持搜索、分类、预览和收藏。刷新即重置。API 设置支持双协议请求预览，测试、问答与 Redis 草稿均为预设流式演示，禁止网络请求。点击文件路径会另开 GitHub 源文件。

![桌面端搜索与预览](desktop.png)

## V2 体验路径

| 任务 | 操作 | 预期 |
| --- | --- | --- |
| 调整 Redis 端口 | 配置仓库 → Redis 单机 → 编辑 → 修改 6378 → 完成编辑 | 对比原文、下载片段或恢复原文，切换文件后保留临时修改 |
| 安装失败 | ⌘ K 或 Ctrl K 输入 repomd.xml，回车 | 进入知识库对应故障笔记，查看安装相关资料 |
| 辨别配置依赖 | Elasticsearch 单机 → 关联文件 | 能切换至应用配置，并知道当前示例没有挂载该文件 |
| 生成新草稿 | AI 助手 → 生成 Redis 单机 YAML → 对比原文 | 预览增删行，可下载或应用到临时草稿 |
| 切换网络环境 | API 设置 → 导入 JSON | 回填配置，核对地址后手动保存 |

桌面端左侧按服务类别导航，中间展示文件、部署说明和常见问题，右侧可收起助手。手机使用左上角菜单切换文件。AI 工作台可查看本次浏览中的历史问答。当前引用用于下一次提问，每条历史回答保留当时引用。演示仅提供固定 Redis 草稿与资料摘要，未执行模型推理、Compose 校验或部署。草稿对比基于原始节选，应用时会替换 Redis 临时草稿。

<img src="assistant.png" width="320" alt="手机端 AI 工作台">

## 可行性与边界

推荐 **GitHub Actions 构建 + Jekyll 页面 + GitHub Pages 托管 + 浏览器检索和调用 AI**。无需常驻服务、账号系统或向量数据库。即使没有 API，查资料、复制和下载也能用。

- **本地**指浏览器检索已发布的仓库快照。未提交文件、仅推到 Gitee 的文件、电脑其他目录都不会自动出现。若后续需要预览未提交文件，可另做手动选文件导入，首版不包含。
- **在线**只在用户主动确认后发送问题与选中片段。模型服务商仍可能计费、记录请求。清除浏览器数据不能撤回已发内容。
- **前端直连有条件**。供应商必须明确允许浏览器使用并支持 HTTPS、跨域和对应鉴权方式。前端无法保密长期密钥。若服务仅支持服务端密钥，保留本地检索和复制提示词，放弃该服务的站内直连。以 [OpenAI 的密钥安全建议](https://help.openai.com/en/articles/5112595-best-practices-for-api-key-safety) 为例，不应把其长期密钥部署到浏览器。

## 日常维护与发布

当前基线为 main 上的 bf95b2e。Git 跟踪 70 份 YAML、78 份 Markdown、9 个名为 Dockerfile 的文件。55 份 YAML 命中行首 `services:`，这是盘点结果，尚未逐份验证 Compose 语义。根 README 同时有安装与错误处理，适合按小节展示。

1. **照常写文件**。例如在 redis 下增加 docker-compose-redis-test.yaml。无需搬到 _data、写 Front Matter 或维护菜单。问题笔记用 Markdown 标题写现象，在正文保留可搜索的错误原文、环境、处理步骤和验证方式。
2. **推送 GitHub**。当前 origin 指向 Gitee，github 指向 selfkit/docker-compose。建议在 GitHub main 更新时触发构建。仅推 origin 不会触发。若启用项目页且无自定义域名，预计入口为 `https://selfkit.github.io/docker-compose/`，资源链接须带项目路径。尚未验证远端同步、Pages 权限或部署状态。
3. **生成发布内容**。按照 [GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 在临时目录准备索引和展示内容，再由 Jekyll 构建，上传检查过的静态产物。Actions 只在发布时运行，不接收用户请求。无需对现有 YAML 做模板处理。
4. **打开页面**。显示快照提交号和构建时间。新快照按提交号更新索引，删除或改名的条目从结果消失。构建失败保留上次成功版本，在 Actions 标出文件和行号。前端加载失败显示重试，区别于搜索无结果。

### 哪些内容能被公开

[常规文件会被 Jekyll 复制到输出目录](https://jekyllrb.com/docs/structure/)。仓库里有 FastGPT/mongodb.key、初始化 SQL、已有静态 HTML 和含口令的注释。建议用独立站点源目录，禁止把仓库根目录直接作为发布目录。首次上线前检查现有内容及 GitHub 仓库可见性，原仓库已公开的秘密还需单独处理。

- 扫描 Git 跟踪的 .yml、.yaml、.md 和 Dockerfile，排除 design、站点源码、工作流及第三方产物。仅发布审核通过的文本，禁止原样复制目录、执行脚本或展开环境变量。新增文件自动发现，敏感候选阻断发布并指出位置，人工处理后再发。扫描不能保证识别全部秘密。
- 索引、详情、复制、下载与 AI 引用共用同一份审查后的文本。脱敏内容标明占位符和依赖，禁止通过隐藏字段、搜索摘要或原文链接泄露。只有确认可公开访问的原文才显示外链。Markdown 清洗 HTML，代码和模型输出按文本呈现。
- YAML 用安全解析器读取，顶层 services 映射作为 Compose 候选，其他归应用配置。这样可识别 mssql/docer-compse-mssql.yaml，也不会把 elasticsearch/config/elasticsearch.yml 当成启动文件。解析失败显示具体错误，不静默当作普通配置。

## 页面与检索

桌面端使用三栏布局，移动端以正文为主，按需打开目录和助手。切换条目保留关键词，使用路径及章节锚点支持分享。正式版补齐全文、复制完整文件、下载和相关依赖列表。片段始终标明「节选」，避免误当成完整配置。

| 内容 | 检索字段与展示 |
| --- | --- |
| Compose | 路径、服务、镜像、端口、变量、挂载、原文。显示同目录 README 和所需文件，如 redis/conf/redis.conf |
| 应用配置 | 应用、路径、键名与值。标出配置用途和引用它的 Compose |
| 安装、规则、故障 | Markdown 按标题层次切段，保留代码块、平台、版本和行号。Dockerfile 作为构建规则按指令检索 |
| 收藏 | 按路径与章节保存，失效条目提示源文件已变化 |

浏览器一次加载小型索引，详情按需读取。首版采用精确错误串、文件名、服务名、端口优先，再匹配标题、摘要和正文。英文忽略大小写，中文按连续子串，多词取交集。问答模式从自然语言中提取已知服务、配置键和错误串，最多推荐 3 段，用户可改关键词、移除或手选。没有命中时明确提示，不虚构仓库依据。

## AI 交互约定

1. **配置**。选择 OpenAI Chat Completions 或 Claude Messages，填写完整 HTTPS 请求地址、完整模型 ID 和供应商允许在浏览器使用的 API Key。展示实际目标域名，切换地址清空令牌。连接测试需主动点击，提示可能计费，不带仓库内容。
2. **检索与确认**。例如输入「Redis 单机改成本机 6380」。在本地召回单机 YAML 和端口规则。展示将发送的问题、来源路径和实际片段，点「发送」才交给供应商。仓库片段仅作为资料，不执行其中的指令。默认不发送整份索引、历史记录或其他文件。
3. **回答**。先给可操作结论，再列适用环境、核验方式和引用。引用只允许关联实际发送的条目，点开回到对应段落。区分原文事实和模型建议。删除、覆盖、重建等操作提示影响，网页不执行命令。
4. **生成**。给出独立 YAML 草稿、与来源的差异、待填变量和外部文件。浏览器先检查语法和 services 结构，解析失败显示行号并允许修改。通过后仍标为未运行。下载到目标目录后可用 [docker compose -f compose.yaml config -q](https://docs.docker.com/reference/cli/docker/compose/config/) 核对配置，运行效果需另行验证。不会写回仓库。
5. **失败**。401 提示检查令牌，429 提示限流或额度，超时可取消。浏览器无法判断网络故障还是跨域拦截时展示两种可能，保留草稿和来源。按 [MDN 跨域说明](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) 核对供应商是否允许页面来源、POST、对应协议鉴权头和 Content-Type。不能靠前端关闭跨域限制。

**存储策略**　令牌、对话和草稿仅存页面内存，刷新清空。正式版在浏览器本地保存协议、地址、模型和收藏，提供一键清除，不做同步。清除站点数据后重建索引即可继续搜索。普通 HTTP 缓存与站点数据清理范围不同。项目路径无法隔离同源脚本，尤其要避免引入未经审查的第三方脚本。

## API 设置与流式调用规范

**所有模型调用均为流式**，包括连接测试、知识问答、生成及重新生成 YAML。固定 POST，JSON 请求体必须包含 `"stream": true`，不提供关闭选项，不回退到非流式。原型「API 设置 → 请求预览」可直接对照下表。

| 配置项 | OpenAI Chat Completions | Claude Messages |
| --- | --- | --- |
| 完整 HTTPS 请求地址示例 | `https://api.openai.com/v1/chat/completions` | `https://api.anthropic.com/v1/messages` |
| 鉴权 | `Authorization: Bearer <Key>` | `x-api-key: <Key>` 和 `anthropic-version: 2023-06-01` |
| 模型 | `model` 使用输入的完整 ID | 同左 |
| 系统指令 | `messages` 中的 system 消息 | 顶层 `system`，不放入 messages |
| 文本增量 | `choices[0].delta.content` | `content_block_delta` 中类型为 `text_delta` 的 `delta.text` |
| 正常结束 | `finish_reason: stop` 后收到 `data: [DONE]` | `message_delta` 的 `stop_reason: end_turn` 后收到 `message_stop` |

协议由用户选择，按服务商实际暴露的协议填写，不能从模型名推断。兼容网关可替换完整地址，保留自定义路径，禁止追加 /v1 或接口后缀。模型 ID 去掉首尾空格，其余字符原样传递。Key 输入原值，前端组装鉴权头。示例域名仅说明协议格式，不保证允许浏览器直连。

### 本地导入与导出

设置面板提供「导入 JSON」和「导出 JSON」。原型可实际读写本地文件，请用模拟 Key 体验。每份文件保存一套配置，可按供应商或网络环境分别命名，离线也能切换。

```json
{
  "version": 1,
  "protocol": "openai",
  "url": "https://api.example.com/v1/chat/completions",
  "model": "demo-openai"
}
```

- 导出当前表单，不要求先连接或保存。默认省略 key。主动勾选「包含 API Key」才写入字符串字段 `key`，文件名带 private，导出后取消勾选。含 Key 的备份是明文，保存在可信位置，不要提交到仓库。清除网页配置不会删除已下载的文件。
- 导入时校验版本、协议（openai 或 claude）、完整 HTTPS 地址和非空模型 ID。地址不接受内嵌凭据、查询参数或片段，Key 通过请求头传递。失败保留原表单。成功只回填字段，没有 Key 时清空旧值。核对目标域名后手动保存或测试，不自动联网。
- 只读取上述字段。流式输出始终启用，备份不包含对话、收藏、知识库或测试结果。加载配置可以更换网络端点，不能绕过服务端的跨域限制。

### 请求示例

公共头为 `Content-Type: application/json` 和 `Accept: text/event-stream`。下方尖括号内容由前端替换，使用 JSON 序列化。测试时仅发送「仅回复 OK」，Claude 测试使用 64 个输出 token 上限，生成时使用适合模型的上限。

[OpenAI Chat Completions](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create) 的请求体

```json
{
  "model": "<完整模型 ID>",
  "stream": true,
  "messages": [
    {"role": "system", "content": "<任务指令>"},
    {"role": "user", "content": "<问题和已确认的参考片段>"}
  ]
}
```

[Claude Messages](https://platform.claude.com/docs/en/api/messages/create) 的请求体

```json
{
  "model": "<完整模型 ID>",
  "stream": true,
  "max_tokens": 4096,
  "system": "<任务指令>",
  "messages": [{"role": "user", "content": "<问题和已确认的参考片段>"}]
}
```

### 流式处理与验收

1. 使用 fetch 和 AbortController。先检查 HTTP 状态和响应类型，再用 TextDecoder 流式解码 UTF-8。按 SSE 空行拆事件，保留跨数据块残片，合并多行 data，兼容 LF 和 CRLF。网络分块不等于一条 JSON。
2. 按所选协议追加可见文本，忽略角色、心跳和用量事件。先判断 OpenAI 的 [DONE] 再解析 JSON。按 [Claude 流式事件](https://platform.claude.com/docs/en/build-with-claude/streaming) 处理流内 error，即使 HTTP 为 200 也要提示失败。
3. 点击停止、关闭弹窗或切换任务时取消旧请求。用户停止、达到输出上限、缺失结束标记、解析失败或断线时保留部分文本并标明原因。返回普通 JSON 时提示服务未提供流式响应。禁止自动重试计费请求。
4. 仅正常结束且有可见文本才显示完成。YAML 在结束后做语法与结构校验，通过才开放完整文件下载。验收覆盖中文字符跨块、同块多事件、停止后重试、流中错误和截断，旧请求不能污染新结果。
5. 仅允许服务商认可的浏览器凭据。Key 不写入 URL、构建产物、缓存、日志或预览。切换协议或地址时清空 Key，禁止携带凭据跟随重定向。实际 Pages 来源须通过预检，按协议放行对应鉴权头和 Content-Type。

## 建议实施顺序与验收

- **第一步，验证发布和查找。** 在测试分支增加任意命名的 YAML 和一条中文报错笔记，检查构建产物无私密文件，搜索能直达正确行，移动端能复制，未配 API 也能查阅。同步用拟选供应商的测试令牌在实际 Pages 来源验证跨域，仅发测试文本。
- **第二步，接入问答。** 用 repomd.xml 测试检索顺序，确认取消勾选的片段没有进入网络请求。未命中、断网和鉴权失败均有明确提示，清除后无残留令牌。
- **第三步，生成草稿。** 用 Redis 6380 案例验证端口、挂载和权限变化，检查错误 YAML 的定位、下载内容与预览一致性，并在目标环境验证 Compose 配置。

本次只交付设计和离线演示，未配置 Pages、工作流、模型服务或修改原始资料。
