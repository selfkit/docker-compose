# Compose 管理脚本示例

下文保留了原脚本示例。执行前请逐项核对项目名、文件名和停止、删除操作的范围。

> 1. 设置权限 chmod u+x start_docker_compose.sh
> 2. 检查编码 vim start_docker_compose.sh
     >    1. :set ff
>    2. :set ff=unix
>    3. wq!
（敏感参数已省略）
> 4.  如果配置文件被修改 `start_docker_compose.sh start`还有重建的功能

```shell
#!/bin/bash
echo .
echo ===========================
echo  option docker-compose.yml
echo  如果非root用户使用，请在命令前加入sudo (sudo docker ps)
echo ============================

PS3="your choice is [7 for quit ]: "

while :
do
	select choice in start stop restart remove rmi dps quit
	do
		case "$choice" in
			start)
				docker-compose -f docker-compose-xxx.yml -p xx up -d
				break;
				;;
			stop)
				docker stop container_name
				break;
				;;
			restart)
				docker restart container_name
				break;
				;;
			remove)
			    docker stop container_name
				docker rm container_name
				break;
				;;
            dps)
                docker ps
                break;
                ;;
            rmi)
               docker stop container_name
               docker rm container_name
               docker rmi $(docker images -q --filter reference=容器名:tag)
               break;
               ;;
			quit)
				exit
				;;
			*)
				echo "invalid option!!!"
				;;
		esac
		echo "------------------------------------------"
	done
done

```
