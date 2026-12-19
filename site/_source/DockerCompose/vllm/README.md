---
name: "vLLM"
category: "AI 与推理"
summary: "文本向量化"
description: "将文本转换为向量，供语义检索使用。"
variants:
  docker-compose-qwen3_embedding.yml:
    name: "GPU 推理"
    description: "用 GPU 运行 Qwen3 Embedding，将文本转换为向量供语义检索使用。"
  docker-compose-qwen3_embedding_cpu.yml:
    name: "CPU 推理"
    description: "在无独立显卡的机器上运行文本向量服务，适合小批量验证。"
---

# vLLM 向量服务 · 操作指南

在 `models/Qwen3-Embedding-8B` 准备模型文件。按硬件选择 CPU 或 GPU 入口，两者共用宿主机端口。

在本目录选择所需入口，分别执行对应命令。

**场景问题**　[向量服务常见问题](ISSUES.md)

## [docker-compose-qwen3_embedding.yml](docker-compose-qwen3_embedding.yml)

| 服务 | 端口映射 |
| --- | --- |
| `vllm-service` | `7300:8000`、`7301:8001` |

```sh
docker compose -f docker-compose-qwen3_embedding.yml -p qwen3_embedding config --quiet &&
docker compose -f docker-compose-qwen3_embedding.yml -p qwen3_embedding up -d
docker compose -f docker-compose-qwen3_embedding.yml -p qwen3_embedding ps
```

## [docker-compose-qwen3_embedding_cpu.yml](docker-compose-qwen3_embedding_cpu.yml)

| 服务 | 端口映射 |
| --- | --- |
| `vllm-service` | `7300:8000`、`7301:8001` |

```sh
docker compose -f docker-compose-qwen3_embedding_cpu.yml -p qwen3_embedding config --quiet &&
docker compose -f docker-compose-qwen3_embedding_cpu.yml -p qwen3_embedding up -d
docker compose -f docker-compose-qwen3_embedding_cpu.yml -p qwen3_embedding ps
```

## 基础配置参数

### `--model`

- **类型**: `string`
- **必需**: ✅ 是
- **说明**: 模型文件路径（本地路径或 HuggingFace 模型ID）
- **示例**:
    - 本地路径: `/models/Qwen3-Embedding-8B`
    - HF模型: `BAAI/bge-large-zh-v1.5`

### `--task`

- **类型**: `string`
- **必需**: ❌ 否
- **默认值**: `generate`
- **可选值**: `generate`, `embed`
- **说明**: 指定服务任务类型
    - `generate`: 文本生成任务（LLM）
    - `embed`: 嵌入向量生成任务（Embedding）
- **示例**: `--task embed`

### `--served-model-name`

- **类型**: `string`
- **必需**: ❌ 否
- **默认值**: 与 `--model` 相同
- **说明**: API调用时使用的模型名称（自定义别名）
- **建议**: 使用简短易记的名称，避免使用完整路径
- **示例**: `qwen3-emb-8b`, `my-embedding-model`

### `--dtype`

- **类型**: `string`
- **必需**: ❌ 否
- **默认值**: `auto`
- **可选值**: `auto`, `float16`, `bfloat16`, `float32`
- **说明**: 模型权重的数据类型
    - `auto`: 自动选择（推荐）
    - `float16`: 半精度浮点（节省显存，速度快）
    - `bfloat16`: Brain Float16（更稳定，Ampere架构推荐）
    - `float32`: 全精度（显存占用大，一般不推荐）

---

## 网络配置参数

### `--host`

- **类型**: `string`
- **必需**: ❌ 否
- **默认值**: `127.0.0.1`
- **说明**: 服务监听的主机地址
    - `0.0.0.0`: 监听所有网络接口（Docker容器必须使用）
    - `127.0.0.1`: 仅本地访问
- **示例**: `--host 0.0.0.0`

### `--port`

- **类型**: `int`
- **必需**: ❌ 否
- **默认值**: `8000`
- **说明**: 服务监听的端口号
- **示例**: `--port 8000`

---

## 性能优化参数

### `--max-model-len`

- **类型**: `int`
- **必需**: ❌ 否
- **默认值**: 模型配置文件中的值
- **说明**: 模型支持的最大序列长度（tokens）
- **建议**:
    - 根据实际需求设置，过大会浪费显存
    - Embedding模型通常为 512-8192
    - 长文本模型可设置为 32768-131072
- **示例**: `--max-model-len 40960`

### `--max-num-seqs`

- **类型**: `int`
- **必需**: ❌ 否
- **默认值**: `256`
- **说明**: 最大并发处理的序列数（批处理大小）
- **影响**:
    - 越大吞吐量越高，但显存占用越多
    - 建议从小到大调整，观察显存使用情况
- **推荐值**:
    - 小显存（8GB）: 2-8
    - 中等显存（16-24GB）: 8-32
    - 大显存（40GB+）: 32-256
- **示例**: `--max-num-seqs 4`

### `--max-num-batched-tokens`

- **类型**: `int`
- **必需**: ❌ 否
- **默认值**: 与 `--max-model-len` 相关
（敏感参数已省略）
- **计算公式**: `max-num-seqs × 平均序列长度`
- **作用**: 防止批处理时显存溢出
- **示例**: `--max-num-batched-tokens 40960`

### `--block-size`

- **类型**: `int`
- **必需**: ❌ 否
- **默认值**: `16`
- **可选值**: `8`, `16`, `32`
- **说明**: KV缓存的内存块大小
- **影响**:
    - 较大的块大小可能减少内存碎片
    - 较小的块大小更灵活，但开销可能更大
- **推荐**: 通常使用默认值或 `32`

---

## 显存管理参数

### `--gpu-memory-utilization`

- **类型**: `float`
- **必需**: ❌ 否
- **默认值**: `0.9`
- **范围**: `0.0 - 1.0`
- **说明**: GPU显存使用率的上限
- **建议**:
    - 单模型部署: `0.85 - 0.95`
    - 多模型共存: `0.6 - 0.8`
    - 避免设置为 `1.0`（留出缓冲空间）
- **示例**: `--gpu-memory-utilization 0.8`

### `VLLM_USE_FLASH_ATTN`

- **类型**: `环境变量`
- **可选值**: `0`, `1`
- **说明**: 是否强制启用 FlashAttention
- **作用**: 加速注意力计算，降低显存占用
- **要求**: GPU架构 >= Ampere (RTX 30系列、A100等)
- **示例**: `VLLM_USE_FLASH_ATTN=1`

---

## 高级功能参数

### `--hf_overrides`

- **类型**: `JSON字符串`
- **必需**: ❌ 否
- **说明**: 覆盖 Hugging Face 模型的配置参数
- **用途**: 修改模型的默认行为（如启用特殊功能）
- **示例**:

```bash
  --hf_overrides '{"is_matryoshka": true}'
  --hf_overrides '{"rope_scaling": {"type": "linear", "factor": 2.0}}'
```

### `--enable-auto-tool-choice`

- **类型**: `flag`
- **说明**: 启用自动工具选择功能
- **适用场景**: LLM 代理任务（Agent）
- **注意**: **嵌入模型通常不需要此参数**

### `--tool-call-parser`

- **类型**: `string`
- **可选值**: `hermes`, `mistral`, `internlm`, `llama`
- **说明**: 指定工具调用的解析格式
- **注意**: **嵌入模型通常不需要此参数**

### `TRUST_REMOTE_CODE`

- **类型**: `环境变量`
- **可选值**: `true`, `false`
- **说明**: 是否允许执行模型仓库中的自定义代码
- **风险**: 存在安全风险，仅信任可靠来源的模型
- **示例**: `TRUST_REMOTE_CODE=true`

---

## 使用示例

### Python 客户端调用

```python
from openai import OpenAI

# 连接到 vLLM 服务
client = OpenAI(
（敏感参数已省略）
    base_url="http://localhost:7300/v1"
)

# 生成嵌入向量
response = client.embeddings.create(
    model="qwen3-emb-8b",  # 使用自定义的模型名称
    input=["这是一段测试文本", "另一段文本"],
    encoding_format="float"
)

# 获取嵌入向量
embeddings = [data.embedding for data in response.data]
print(f"向量维度: {len(embeddings[0])}")
```

### cURL 测试

```bash
# 查看可用模型
curl http://localhost:7300/v1/models

# 生成嵌入向量
curl http://localhost:7300/v1/embeddings \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3-emb-8b",
    "input": "测试文本"
  }'
```

---

## 参数调优建议

### 小显存 GPU (8-12GB)

```yaml
--gpu-memory-utilization: "0.75"
--max-num-seqs: "2"
--max-model-len: "8192"
--max-num-batched-tokens: "16384"
```

### 中等显存 GPU (16-24GB)

```yaml
--gpu-memory-utilization: "0.85"
--max-num-seqs: "8"
--max-model-len: "32768"
--max-num-batched-tokens: "65536"
```

### 大显存 GPU (40GB+)

```yaml
--gpu-memory-utilization: "0.90"
--max-num-seqs: "32"
--max-model-len: "65536"
--max-num-batched-tokens: "131072"
```

---

## 参考资源

- [vLLM 官方文档](https://docs.vllm.ai/)
（敏感参数已省略）

[返回容器目录](../README.md)
