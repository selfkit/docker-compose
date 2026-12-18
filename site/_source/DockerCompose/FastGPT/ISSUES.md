# FastGPT 与 pgvector · 数据库查询超时与 AVX 支持

先确认 MongoDB 进程已启动，再查看应用与数据库的连接日志。若数据库启动即退出，检查 CPU 指令集。

## Operation `users.findOne()` buffering timed out after 10000ms

> https://doc.fastgpt.in/docs/development/docker/#operation-auth_codesfindone-buffering-timed-out-after-10000ms

## 查看cpu 支持不支持 AVX

要确定你的电脑 CPU 是否支持 AVX 指令集，可以在 Windows 10 和 Linux 系统上使用不同的方法。以下是具体的操作步骤：

### Windows 10

1. **使用系统信息工具**

    * 按 `Windows + R` 打开运行对话框。
    * 输入 `msinfo32` 并按回车，打开系统信息窗口。
    * 在左侧导航中，选择 “系统摘要”。
    * 在右侧窗格中，查找 "处理器" 条目，查看处理器信息。
    * 如果你的 CPU 支持 AVX，通常会在处理器信息中列出相关支持情况。
2. **使用 CPU-Z**

    * 下载并安装 CPU-Z 软件 CPU-Z 下载链接。
    * 打开 CPU-Z 软件，选择 “CPU” 选项卡。
    * 在“指令集” (Instructions) 部分，查找是否有 `AVX` 或 `AVX2` 等条目。

### Linux

1. **使用 `lscpu` 命令**
    * 打开终端。
    * 输入 `lscpu` 并按回车。
    * 查找 `Flags` 条目。
    * 如果 `Flags` 列表中包含 `avx` 或 `avx2`，则说明你的 CPU 支持 AVX 指令集。

```bash
lscpu | grep avx
```

2. **使用 `/proc/cpuinfo` 文件**
    * 打开终端。
    * 输入以下命令：

```bash
grep -o 'avx[^ ]*' /proc/cpuinfo
```

* 如果输出中有 `avx` 或 `avx2`，则说明你的 CPU 支持 AVX 指令集。

通过以上步骤，你可以在 Windows 10 和 Linux 系统上轻松检查你的 CPU 是否支持 AVX 指令集。

[返回操作文档](README.md)
