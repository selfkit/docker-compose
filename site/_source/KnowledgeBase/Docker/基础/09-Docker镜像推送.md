# 镜像推送

```shell
# 登录认证仓库
（敏感参数已省略）

# 获取镜像
docker pull 镜像仓库地址

# 将本地镜像名 改为 一个新镜像仓库地址
docker tag 镜像名 新镜像仓库地址

# 推送镜像
docker push 新镜像仓库地址
```

---

举例

```shell
# 认证harbor私服
（敏感参数已省略）

docker pull nginx

docker tag nginx example.invalid:11000/zhengqing/nginx:latest

docker push example.invalid:11000/zhengqing/nginx:latest
```
