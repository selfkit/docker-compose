# vLLM 向量服务 · 向量服务常见问题

GPU 显存相关检查仅适用于 GPU 入口。先确认模型目录和所启动的版本。

## Q1: 显存溢出 (Out of Memory)

**解决方案**:
1. 降低 `--gpu-memory-utilization` (如 `0.7`)
2. 减少 `--max-num-seqs` (如 `2`)
3. 减少 `--max-model-len` (如 `8192`)
4. 使用更小的 `--dtype` (如 `float16`)

## Q2: 吞吐量太低

**解决方案**:
1. 增加 `--max-num-seqs` (如 `16`, `32`)
2. 增加 `--max-num-batched-tokens`
3. 确保 `VLLM_USE_FLASH_ATTN=1` 已启用

## Q3: 模型加载失败

**检查项**:
1. 确认模型路径正确（容器内路径）
2. 确认卷挂载正确
3. 检查 `TRUST_REMOTE_CODE=true` 是否设置
4. 查看日志: `docker-compose logs vllm-service`

## Q4: 无法访问服务

**检查项**:
1. 确认 `--host 0.0.0.0` 已设置
2. 检查端口映射 `7300:8000`
3. 检查防火墙规则
4. 测试: `curl http://localhost:7300/v1/models`

## Q5: 如何查看服务状态

```bash
# 查看容器状态
docker ps | grep qwen3_embedding

# 查看 GPU 使用情况
nvidia-smi

# 查看 Prometheus 指标
curl http://localhost:7301/metrics
```

[返回操作文档](README.md)
