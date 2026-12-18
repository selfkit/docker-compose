# 站点工具

此处存放 Compose Dock 的构建与校验工具，不属于站点产物。与现有 Compose 服务脚本独立。

数据对齐待单独确认。目前不扫描仓库服务目录，不复制源文件，不执行 Compose 或仓库脚本。

## 验证演示站

从仓库根目录运行离线协议测试：

    node --test tools/site/mock-stream.test.cjs

构建后可用本机 Chrome/Chromium 检查桌面和手机交互（仅连接临时回环服务器）。
按构建配置传入相同的 baseurl；非默认浏览器可指定 CHROME_BIN：

    node --experimental-websocket tools/site/browser-smoke.cjs site/_site
    node --experimental-websocket tools/site/browser-smoke.cjs site/_site /docker-compose

两条命令分别对应以根路径和项目子路径构建的产物。

Pages 上传前会运行 `python3 tools/site/check-pages-output.py site/_site`。当前固定为五个站点文件；新增公开资源须同步审查并更新允许名单。
