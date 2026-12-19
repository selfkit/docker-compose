---
name: "Jupyter"
category: "数据处理"
summary: "交互式分析"
description: "通过 Notebook 分析数据或训练模型。"
variants:
  docker-compose-spark-jupyter.yml:
    name: "Spark 分析环境"
    description: "在 Notebook 里运行 Spark 代码，交互式处理数据集。"
  docker-compose-tensorflow-jupyter.yml:
    name: "TensorFlow 环境"
    description: "在 Notebook 里调试 TensorFlow 模型和训练代码。"
---

# Jupyter Notebook · 操作指南

按工作负载选择 Spark 或 TensorFlow。两份配置默认占用同一组端口，先确认 notebooks 的挂载路径。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[Notebook 启动失败](ISSUES.md)

## [docker-compose-spark-jupyter.yml](docker-compose-spark-jupyter.yml)

| 服务 | 端口映射 |
| --- | --- |
| `jupyter` | `${WEB_PORT:-8888}:8888`、`${TEMP_PORT:-8084}:8084` |

```sh
docker compose -f docker-compose-spark-jupyter.yml -p jupyter config --quiet &&
docker compose -f docker-compose-spark-jupyter.yml -p jupyter up -d
docker compose -f docker-compose-spark-jupyter.yml -p jupyter ps
```

## [docker-compose-tensorflow-jupyter.yml](docker-compose-tensorflow-jupyter.yml)

| 服务 | 端口映射 |
| --- | --- |
| `jupyter` | `${WEB_PORT:-8888}:8888`、`${TEMP_PORT:-8084}:8084` |

```sh
docker compose -f docker-compose-tensorflow-jupyter.yml -p jupyter config --quiet &&
docker compose -f docker-compose-tensorflow-jupyter.yml -p jupyter up -d
docker compose -f docker-compose-tensorflow-jupyter.yml -p jupyter ps
```

## 不同镜像说明

> [dockerhub](https://hub.docker.com/u/jupyter)
（敏感参数已省略）
- 基础镜像：base-notebook、minimal-notebook、scipy-notebook 适合需要轻量级或通用科学计算环境的用户。
- 数据科学：datascience-notebook 和 r-notebook 适合数据科学家。
- 深度学习：tensorflow-notebook 适合深度学习开发者。
- 大数据：pyspark-notebook 和 all-spark-notebook 适合大数据开发者。
- 多用户环境：jupyterhub 适合团队协作或教育场景

## 相关环境变量

- JUPYTER_ENABLE_LAB：设置为 yes 时，启动 JupyterLab 而不是经典的 Jupyter Notebook。
（敏感参数已省略）
- JUPYTER_PORT：设置 Jupyter 服务的端口号（默认是 8888）。
- JUPYTER_NOTEBOOK_DIR：设置 Jupyter 的工作目录（默认是 /home/jovyan/work）

### TensorFlow 相关环境变量

- TF_FORCE_GPU_ALLOW_GROWTH：设置为 true 时，允许 TensorFlow 动态分配 GPU 内存。
- TF_CPP_MIN_LOG_LEVEL：控制 TensorFlow 的日志级别：
  - 0：显示所有日志（默认）。
  - 1：隐藏 INFO 日志。
  - 2：隐藏 INFO 和 WARNING 日志。
  - 3：隐藏所有日志（仅显示 ERROR）。
- CUDA_VISIBLE_DEVICES：指定可见的 GPU 设备（例如 0 或 0,1）。

### 其他环境变量

- GRANT_SUDO：设置为 yes 时，允许用户在容器内使用 sudo。
- CHOWN_HOME：设置为 yes 时，将 /home/jovyan 目录的所有权更改为当前用户
- CHOWN_HOME_OPTS 可以用于指定 chown 命令的额外选项，例如递归更改权限或处理符号链接
  - -R：递归更改目录及其内容的所有权。
  - -L：如果目录中包含符号链接，则更改符号链接指向的文件的所有权。
  - -v：显示详细的更改信息。
（敏感参数已省略）
- NB_UID：设置容器内用户的 UID（用户 ID）。
- NB_GID：设置容器内用户的 GID（组 ID）。

## 基础设置

### 代码补全

1. 内置的代码补全，按下 Tab 键即可触发
2. 更强大的补全功能`jupyterlab-lsp`, 安装好后重启一下同样tab触发

```shell
# file -> new -> terminal
pip install jupyterlab-lsp
pip install python-lsp-server
```

### 修改jovyan密码

1. 进入容器`docker exec -u 0 -it jupyter[容器名] bash`
（敏感参数已省略）
3. 然后将jovyan用户加入到sudo file中`sudo visudo`
在文件中加入

```shell
root    ALL=(ALL:ALL) ALL
jovyan  ALL=(ALL:ALL) ALL
```

### 设置中文

> 1. 运行下面的命令
> 2. setting -> language -> 中文

```shell
pip install jupyterlab-language-pack-zh-CN
```

[返回容器目录](../README.md)
