### Docker 安装 Jenkins

```shell
# 拉取镜像
docker pull jenkins/jenkins:lts

# 创建一个jenkins目录 【注意是反斜杠哦】
mkdir E:\zhengqingya\soft\soft-dev\Docker\data\jenkins_home

# 启动一个jenkins容器      
（敏感参数已省略）
```

（敏感参数已省略）

访问 `Jenkins` [http://127.0.0.1:8081](http://127.0.0.1:8081) ， 
（敏感参数已省略）

（敏感参数已省略）
然后就是安装插件了

> 这里建议选择第二个进行选择性安装

（敏感参数已省略）
创建一个管理员
（敏感参数已省略）

#### 全局工具配置 [http://127.0.0.1:8081/configureTools/](http://127.0.0.1:8081/configureTools/)

（敏感参数已省略）

JDK配置 、Maven配置
（敏感参数已省略）

#### 插件安装  [http://127.0.0.1:8081/pluginManager/available](http://127.0.0.1:8081/pluginManager/available)

> 站点修改： http://mirror.xmission.com/jenkins/updates/update-center.json

1. `Pipeline`
2. `Blue Ocean`
3. `Discard Old Build` ：删除Jenkins旧的构建来释放磁盘空间
4. `Pipeline Maven Integration`
5. `Localization: Chinese (Simplified)`：中文插件

可参考：
（敏感参数已省略）
[晒一晒Jenkins那些常用插件](https://www.jianshu.com/p/e0b7d377132a?from=timeline)

