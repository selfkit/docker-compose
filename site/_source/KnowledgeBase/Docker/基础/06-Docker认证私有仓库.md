### 认证私有仓库

```shell
# 认证
（敏感参数已省略）
# ex:认证阿里云
# docker login -u xxx registry.cn-hangzhou.aliyuncs.com
# 认证harbor私服
（敏感参数已省略）
```

### 查看密码

（敏感参数已省略）

```shell
# 查看密码
cat ~/.docker/config.json


# ex:
{
        "auths": {
                "ccr.ccs.tencentyun.com": {
（敏感参数已省略）
                },
                "registry.cn-hangzhou.aliyuncs.com": {
（敏感参数已省略）
                },
                "example.invalid:11000": {
（敏感参数已省略）
                }
        }
}


# 解密
（敏感参数已省略）
```

### 移除认证凭证

```shell
# 移除认证
docker logout 私有仓库地址
# ex:移除阿里云认证
docker logout registry.cn-hangzhou.aliyuncs.com
```
