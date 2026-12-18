# Harbor 1.8.0 离线安装

Harbor是一个用于存储和分发Docker镜像的企业级Registry服务器，通过添加一些企业必需的功能特性，例如安全、标识和管理等，扩展了开源Docker Distribution。作为一个企业级私有Registry服务器，Harbor提供了更好的性能和安全。提升用户使用Registry构建和运行环境传输镜像的效率。Harbor支持安装在多个Registry节点的镜像资源复制，镜像全部保存在私有Registry中， 确保数据和知识产权在公司内部网络中管控。另外，Harbor也提供了高级的安全特性，诸如用户管理，访问控制和活动审计等。

## 安装与验证

1. 解压安装包

```sh
tar -zxvf harbor-offline-installer-v1.8.0.tgz
```

2. 修改配置文件 `vi harbor/harbor.yml`

```yaml
# 修改为域名或你服务器 IP
hostname: 192.0.2.151
```

3. 执行安装脚本`harbor/install.sh`
4. 验证安装是否成功

```text
通过浏览器访问 http://192.0.2.151 ，看到登录页面
（敏感参数已省略）
```

## 参考资料

- [Docker Compose 部署 Harbor](https://yangzhiwen911.github.io/ludi/DockerCompose/030.%5B%E6%9D%8E%E5%8D%AB%E6%B0%91%5D%E5%88%86%E5%B8%83%E5%BC%8F%E7%B3%BB%E7%BB%9F%E6%9E%B6%E6%9E%84%E5%B7%A5%E7%A8%8B%E5%B8%88-DockerCompose-%E9%83%A8%E7%BD%B2-Harbor.html)
- [GITHUB](https://github.com/goharbor/harbor)
- [阿里云主机使用 docker-compose 部署 harbor 镜像仓库](https://developer.aliyun.com/article/1449466)
（敏感参数已省略）
