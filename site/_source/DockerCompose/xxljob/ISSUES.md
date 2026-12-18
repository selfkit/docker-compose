# XXL-JOB · 调度失败与数据库连接

先区分调度中心启动失败和任务调用失败。

## 数据库依赖未定义

`docker compose config` 会报告 `mysql` 未定义。当前入口只声明了 `xxl-job-admin`，但 `depends_on` 引用了 `mysql`，连接地址也使用了 `mysql:3306/xxl_job`。需要先确认是一起编排 MySQL 还是连接已有数据库，并保证依赖声明与连接地址一致。仅重启调度中心无法解决依赖缺失。

## 任务调用时报 Connection refused

检查执行器上报的 `xxl.job.executor.ip` 和 `xxl.job.executor.port`，从调度中心所在网络验证执行器是否在对应地址监听。

[返回操作文档](README.md)
