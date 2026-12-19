---
name: "XXL-JOB"
category: "自动化与消息"
summary: "任务调度"
description: "统一配置定时任务，向业务执行器下发任务并查看执行结果。"
---

# XXL-JOB · 操作指南

先验证调度中心和数据库，再检查调度中心能否访问执行器。

**场景问题**　[调度失败与数据库连接](ISSUES.md)

## [docker-compose-xxljob.yml](docker-compose-xxljob.yml)

| 服务 | 端口映射 |
| --- | --- |
| `xxl-job-admin` | `8500:8080`、`8888:8888` |

**启动前需处理** [调度失败与数据库连接](ISSUES.md)。

```sh
docker compose -f docker-compose-xxljob.yml -p xxljob config --quiet
```

## 调度中心

解决数据库依赖后访问 http://localhost:8500/job ，确认调度中心能加载任务列表。

[返回容器目录](../README.md)
