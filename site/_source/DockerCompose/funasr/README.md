---
name: "FunASR"
category: "AI 与推理"
summary: "语音识别"
description: "将录音文件或实时音频转为文本。"
variants:
  docker-compose-funasr.yml:
    name: "离线文件识别"
    description: "把录音文件转写为文本，适合批量整理已有录音。"
  docker-compose-funasr2.yml:
    name: "实时语音识别"
    description: "识别持续输入的音频流，适合实时字幕和语音交互。"
---

# FunASR 语音识别 · 操作指南

离线文件和实时语音使用不同入口，客户端要连接对应的宿主机端口。

在本目录选择所需入口，分别执行对应命令。

## [docker-compose-funasr.yml](docker-compose-funasr.yml)

| 服务 | 端口映射 |
| --- | --- |
| `funasr` | `10095:10095` |

```sh
docker compose -f docker-compose-funasr.yml -p funasr config --quiet &&
docker compose -f docker-compose-funasr.yml -p funasr up -d
docker compose -f docker-compose-funasr.yml -p funasr ps
```

## [docker-compose-funasr2.yml](docker-compose-funasr2.yml)

| 服务 | 端口映射 |
| --- | --- |
| `funasr` | `10096:10095` |

```sh
docker compose -f docker-compose-funasr2.yml -p funasr2 config --quiet &&
docker compose -f docker-compose-funasr2.yml -p funasr2 up -d
docker compose -f docker-compose-funasr2.yml -p funasr2 ps
```

## 客户端

`HTML5 客户端中文说明`

## 快速开始

> 客户端在这里下载
https://alibaba-damo-academy.github.io/FunASR/en/funasr/quick_start_zh.html

## 容器自带的客户端使用 html5

> https://127.0.0.1:1337/static/index.html

```shell
cd funasr/runtime/html5
python h5Server.py --host 0.0.0.0 --port 1337 --certfile 0
```

### 下载依赖

> 我下载到本地了 `Windows/funasr-runtime-resources/html5`
> 然后关闭了 ssl `app.run(debug=False,threaded=True,host=args.host,port=port, ssl_context=None)`

```python
pip install flask
```

## 关闭FunASR服务

1. 查看 funasr-wss-server-2pass/ grep funasr-wss-server  对应的PID
   `ps -x | grep funasr-wss-server-2pass`
   `ps -x | grep funasr-wss-server`
2. 结束
   `kill -9 PID`

## 命令参数介绍

- `--download-model-dir`  模型下载地址，通过设置model ID从Modelscope下载模型
- `--model-dir`  modelscope model ID 或者 本地模型路径
- `--online-model-dir`  modelscope model ID 或者 本地模型路径
- `--vad-dir`  modelscope model ID 或者 本地模型路径
- `--punc-dir`  modelscope model ID 或者 本地模型路径
- `--lm-dir` modelscope model ID 或者 本地模型路径
- `--itn-dir` modelscope model ID 或者 本地模型路径
- `--port`  服务端监听的端口号，默认为 10095
- `--decoder-thread-num`  服务端线程池个数(支持的最大并发路数)， 脚本会根据服务器线程数自动配置decoder-thread-num、io-thread-num
- `--io-thread-num`  服务端启动的IO线程数
- `--model-thread-num`  每路识别的内部线程数(控制ONNX模型的并行)，默认为 1，其中建议 decoder-thread-num*model-thread-num 等于总线程数
- `--certfile`  ssl的证书文件，默认为：../../../ssl_key/server.crt，如果需要关闭ssl，参数设置为0
（敏感参数已省略）
- `--hotword`   热词文件路径，每行一个热词，格式：热词 权重(例如:阿里巴巴 20)，
  如果客户端提供热词，则与客户端提供的热词合并一起使用，服务端热词全局生效，客户端热词只针对对应客户端生效。

## 修改模型及其他参数

> 替换正在使用的模型或者其他参数，需先关闭FunASR服务，修改需要替换的参数，并重新启动FunASR服务。其中模型需为ModelScope中的ASR/VAD/PUNC模型，或者从ModelScope中模型finetune后的模型。
> 执行上述指令后，启动实时语音听写服务。如果模型指定为ModelScope中model id，会自动从MoldeScope中下载如下模型： FSMN-VAD模型, Paraformer-lagre实时模型, Paraformer-lagre非实时模型, CT-Transformer标点预测模型, 基于FST的中文ITN
>
> 如果，您希望部署您finetune后的模型（例如10epoch.pb），需要手动将模型重命名为model.pb，并将原modelscope中模型model.pb替换掉，将路径指定为model_dir即可。如果，您希望部署您finetune后的模型（例如10epoch.pb），需要手动将模型重命名为model.pb，并将原modelscope中模型model.pb替换掉，将路径指定为model_dir即可。

```text
# 例如替换ASR模型为 damo/speech_paraformer-large_asr_nat-zh-cn-16k-common-vocab8404-onnx，则如下设置参数 --model-dir
    --model-dir damo/speech_paraformer-large_asr_nat-zh-cn-16k-common-vocab8404-onnx
# 设置端口号 --port
    --port <port number>
# 设置服务端启动的推理线程数 --decoder-thread-num
    --decoder-thread-num <decoder thread num>
# 设置服务端启动的IO线程数 --io-thread-num
    --io-thread-num <io thread num>
# 关闭SSL证书
    --certfile 0
```

## 关闭SSL证书

```shell
sudo bash funasr-runtime-deploy-online-cpu-zh.sh update --ssl 0
```

[返回容器目录](../README.md)
