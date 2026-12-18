# Apache RocketMQ · Spring Boot 3 启动失败

先确认异常与 RocketMQ 自动配置有关，再核对客户端版本和启动类。

spring boot 3 如何启动不起来在 主类上加上`@Import(RocketMQAutoConfiguration.class)`

[返回操作文档](README.md)
