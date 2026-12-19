# Compose Hub · 项目运行、开发与调试

[编写和发布资料](../README.md#一键新增资料) · [AI 助手使用指南](../docs/ai-assistant.md) · [站点测试工具](../tools/site/README.md) · [GitHub Pages 配置](#github-pages-配置)

这是一个 Jekyll 静态站点。Jekyll 在 `site/` 下运行，资料脚本和测试在仓库根目录运行。下文的命令块均从**仓库根目录**开始，括号内的 `cd site` 只对当前命令生效。

## 本地运行

### 首次安装

本地 Ruby 版本见 [.ruby-version](.ruby-version)，当前为 3.3.8。CI 使用 Ruby 3.4 和 Node.js 22。预览站点只需 Git、Ruby 和 Bundler。新增资料及检查产物需要 Python 3.9+，浏览器测试还需要 Node.js 和 Chrome 或 Chromium。

如果已安装合适版本的 Ruby，可直接安装依赖。macOS 上使用 Homebrew 和 rbenv 时，可先执行以下命令。

```sh
brew install rbenv ruby-build
eval "$(rbenv init - zsh)"
(cd site && rbenv install -s "$(cat .ruby-version)" && ruby -v)
```

安装 [Gemfile](Gemfile) 中的依赖并启动预览。

```sh
(cd site && gem install bundler && bundle install)
(cd site && bundle exec jekyll serve)
```

打开 [http://127.0.0.1:4000/](http://127.0.0.1:4000/)。以后只需执行第二条命令。按 Ctrl+C 停止服务。修改 `_source/` 后先[更新清单](../README.md#本地预览)，再重启预览。

### 模拟项目子路径

排查项目地址下的样式或脚本加载问题时，先停掉已有进程，再用与部署地址一致的路径启动。

```sh
(cd site && bundle exec jekyll serve --baseurl /docker-compose)
```

访问 [http://127.0.0.1:4000/docker-compose/](http://127.0.0.1:4000/docker-compose/)。自定义域名从根路径访问时使用普通的 `serve` 命令即可。

## 开发站点

| 想改什么 | 从哪里开始 |
| --- | --- |
| 页面结构与资源加载 | [index.html](index.html)、[默认布局](_layouts/default.html)、[站点配置](_config.yml) |
| 样式、暗色主题与移动端 | [dock.css](assets/css/dock.css)，界面参考 [V2 原型](../design/README.md) |
| 读取资料、提取用途、解析挂载、渲染 Markdown | [目录插件](_plugins/catalog.rb) 和[目录数据模板](assets/data/catalog.js) |
| 顶部分类、两种侧栏、搜索、详情和编辑器 | [dock.js](assets/js/dock.js) |
| AI 请求和历史记录 | [ai-client.js](assets/js/ai-client.js)、[ai-history.js](assets/js/ai-history.js) 和 [dock.js](assets/js/dock.js) |
| 一键创建、公开清单与自动化检查 | [tools/site](../tools/site/README.md) 和 [Pages 工作流](../.github/workflows/pages.yml) |

### 从源文件到页面

1. `Dock.documents` 通过 `git ls-files` 找到 [_source/](_source/) 下的资料，读取工作区正文，与 [public.sha256](../tools/site/public.sha256) 比对。`new.py` 使用 `git add --intent-to-add` 登记新路径，提交前仍需暂存文件正文。
2. `Dock.catalog` 解析配置、同目录 README 和问题文档。Jekyll 将入口与文章写入 `_site/assets/data/catalog.js`。修改生成文件会在下次构建时丢失。
3. 浏览器按文件路径建立索引。`purposeTree` 按用途聚合服务，`branch` 展示目录树，`guideFor` 按 YAML 文件名过滤说明，`view` 渲染详情。顶部数字统计入口文件，左侧用途分组统计服务目录。
4. URL 片段保存文件和标签页，收藏按路径保存在浏览器。编辑器草稿在刷新后重置，已发送给 AI 的草稿可能随对话保存在本机。详见[连接与历史记录](../docs/ai-assistant.md)。

## 扩展站点功能

| 想增加的功能 | 修改位置与验收 |
| --- | --- |
| 一条 AI 快捷提问 | 在 [dock.js](assets/js/dock.js) 的 `suggestions()` 中追加按钮标题和图标，在 `ask(n)` 的相同位置追加提示词。分别打开配置和知识库，确认点击后填入正确问题，未配置时保留输入并提示设置。 |
| 一种新的 AI 接口协议 | 先确认服务商能否直接使用[现有连接](../docs/ai-assistant.md#新增或切换-ai-连接)。协议不同才需要改代码。在 [dock.js](assets/js/dock.js) 的 `protocols`、`settings()`、`checkBackup()` 添加预设、选项和导入规则，在 [ai-client.js](assets/js/ai-client.js) 处理请求地址、鉴权、消息体、流式与普通回复。用本机测试接口验证连接、追问、停止和备份恢复。 |
| 关联文件的示例内容 | 在 [catalog.rb](_plugins/catalog.rb) 的 `EXAMPLES` 中按服务目录和挂载路径添加单独编写的脱敏文本。用「关联文件」检查实际挂载来源和容器内路径。 |
| 第四个顶部资料分类 | 现有三类中的子目录会自动出现。新增一级分类需在 [catalog.rb](./_plugins/catalog.rb) 的 `documents` 和 `catalog` 中定义允许的路径和入口规则，在 [dock.js](assets/js/dock.js) 中补充 `kinds`、`categories`、详情与分类手册，并更新[浏览器测试](../tools/site/browser-smoke.cjs)中的分类数量与切换断言。 |

修改代码后按[站点工具说明](../tools/site/README.md#验证站点)运行测试。如果新增了需要发布的脚本或样式文件，还要在[页面模板](./_layouts/default.html)中引用，并在[产物校验](../tools/site/check-pages-output.py)中明确列出文件和新增目录。

## 调试与排错

先确认故障发生在哪一步。若构建已经失败，先看终端的第一条错误。若构建通过但页面显示异常，再看浏览器的 Network 和 Console。

| 现象 | 定位方法 |
| --- | --- |
| `gem install bundler` 提示证书主机名不匹配 | 先运行 `gem sources --list`，核对报错中的源地址和代理配置。如果仍使用旧的 `gems.ruby-china.com` 镜像，可用 `gem sources --add https://rubygems.org/ --remove https://gems.ruby-china.com/` 切回官方源后重试。 |
| 新文件没有进入目录 | 用 `git ls-files -- site/_source` 查文件名和大小写，再看下方的目录数据。Compose 需要顶层 `services` 映射，构建文件名为 `Dockerfile`。 |
| 提示「公开资料清单已变化」 | 比较 `git diff -- site/_source` 和 `git diff --cached -- site/_source`，确认磁盘内容与准备提交的内容一致。审核后用 `python3 tools/site/new.py sync 文件路径` 更新指定条目。 |
| `Catalog differs from the approved public sources` | 在仓库根目录检查本次构建的产物。核对清单中的 YAML 和 Dockerfile 是否生成了入口，尤其是只有 `include` 的 YAML。 |
| 多套配置的操作步骤混在一起 | 检查 README 二级标题的链接文字、链接目标和实际文件名，确认三者都包含相同扩展名。参见[多套配置示例](../README.md#同一服务的多套配置)。 |
| 样式空白或页面没有资料 | 在 Network 检查 `dock.css`、`catalog.js` 和 `dock.js` 是否返回 200，核对请求路径与 `baseurl`。修改模板或插件后重新构建。 |
| AI 连接失败 | 在 API 设置检查协议、最终请求地址和模型 ID，在 Network 查看预检请求与 POST 响应。排查截图中隐藏请求头里的密钥。 |
| 本地正常，线上仍是旧内容 | 对照 `git remote -v` 和 `git log -1 --oneline`，核对 GitHub 工作流的分支、提交和 `deploy` 状态。 |

**查一份配置是否进入构建结果。** 在预览页面的浏览器控制台执行，文件名按实际替换。

```js
catalog.entries.filter(entry => entry.path.endsWith("/docker-compose-redis.yml"))
```

找不到记录时检查源文件、清单和构建日志。能找到时检查 `category`、`groupName`、`guide` 和 `issues`，再检查侧栏分组与当前 URL。搜索可用 ⌘ K 或 Ctrl K。

### 全量刷新清单

少量新增或修改优先用[按文件更新](../README.md#本地预览)。删除或重命名时，先按路径暂存变动，审核所有公开资料，确保 `git diff -- site/_source` 没有遗漏的未暂存修改。下面的命令会重新计算全部已登记文件的摘要。

```sh
(
  cd site &&
  bundle exec ruby -rjekyll -r./_plugins/catalog -e '
    files = Dock.documents(Pathname("_source").realpath)
    File.write("../tools/site/public.sha256", Dock.manifest(files))
  '
)
git diff -- tools/site/public.sha256
```

核对差异后，把清单与对应资料一起暂存。清单只能验证文件与审核时一致，不能自动识别敏感内容。

## 构建与测试

以下命令使用 Node.js 22。脚本测试在临时 Git 仓库中执行，浏览器测试使用本机回环接口，无需真实 AI 密钥。

```sh
python3 tools/site/test_new.py
node --test tools/site/ai-client.test.cjs
(cd site && bundle exec jekyll build) &&
python3 tools/site/check-pages-output.py site/_site &&
node tools/site/browser-smoke.cjs site/_site
```

需要复现子路径部署时，构建与浏览器测试都要使用同一个路径。

```sh
(cd site && bundle exec jekyll build --baseurl /docker-compose) &&
python3 tools/site/check-pages-output.py site/_site &&
node tools/site/browser-smoke.cjs site/_site /docker-compose
```

浏览器测试覆盖桌面和手机导航、搜索、手册链接、编辑对比、收藏及 AI 对话。指定浏览器和重建 Markdown 依赖的方法见[工具说明](../tools/site/README.md)。

## GitHub Pages 配置

在[仓库的 Pages 设置](https://github.com/selfkit/docker-compose/settings/pages)将 **Source** 设为 **GitHub Actions**，保持 `main` 为默认分支。日常提交和线上复查见[发布资料](../README.md#github-pages)。

- **自动发布**　推送到 GitHub 的 `main` 后，[Compose Hub Pages](https://github.com/selfkit/docker-compose/actions/workflows/pages.yml) 依次运行脚本测试、协议测试、Jekyll 构建、产物校验和浏览器测试。全部通过才会上传并部署。
- **手动检查**　在 **Run workflow** 中保持 `publish` 未勾选，只执行构建和验证。需要重新部署时，选择默认分支并勾选 `publish`。

工作流只上传核验通过的静态产物。公开 Git 仓库中的源码和历史仍可访问，发布前也要检查其中的配置和凭据。

## 绑定自定义域名

以下以 `dock.example.com` 为例，请把 `example.com` 换成自己的域名。如果根域名已有网站，建议使用子域名，这样可以保留原网站的解析。

1. 打开[仓库的 Pages 设置](https://github.com/selfkit/docker-compose/settings/pages)，确认 **Source** 为 **GitHub Actions**。在 **Custom domain** 填入 `dock.example.com` 并点击 **Save**。只填域名，省略 `https://` 和路径。
2. 到域名服务商的 DNS 控制台，按下表选择与你保存的域名对应的方案。TTL 保持默认即可。

   | 访问域名 | 主机记录 | 类型 | 记录值 |
   | --- | --- | --- | --- |
   | 子域名 `dock.example.com` | `dock` | CNAME | `selfkit.github.io` |
   | 根域名 `example.com` | `@` | A | 分别添加四条记录，每条填一个 IP，见下方 |

   根域名的四个 IPv4 地址为 `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`。子域名只需一条 CNAME，目标固定为 `selfkit.github.io`，不要附加 `/docker-compose`。
3. 回到 Pages 设置，等待 DNS 检查通过。打开 [Actions](https://github.com/selfkit/docker-compose/actions) → **Compose Hub Pages → Run workflow**，选择默认分支，勾选 **publish** 并运行。工作流会读取 Pages 的站点路径并重新构建 Jekyll，无需手改 `baseurl` 或提交 `CNAME` 文件。
4. 证书签发后，在 Pages 设置中勾选 **Enforce HTTPS**。打开 `https://dock.example.com/`，确认首页样式正常、左侧目录能打开文章。自定义域名直接从根路径访问。

如果 DNS 检查未通过，运行 `dig +short dock.example.com CNAME`，预期返回 `selfkit.github.io.`。使用根域名时运行 `dig +short example.com A`，核对上面四个 IP。DNS 传播和 HTTPS 选项启用各可能需要最多 24 小时。详见 [GitHub Pages 自定义域名指南](https://docs.github.com/zh/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)。
