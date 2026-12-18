FROM openjdk:8-jre-alpine


ENV TZ=Asia/Shanghai
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

ENV SENTINEL_AUTH_USERNAME=REPLACE_ME
ENV SENTINEL_AUTH_PASSWORD=REPLACE_ME
ENV NACOS_SERVER_ADDR 127.0.0.1:8848
ENV NACOS_NAMESPACE dev
ENV NACOS_GROUP sentinel-group
ENV NACOS_USERNAME=REPLACE_ME
ENV NACOS_PASSWORD=REPLACE_ME

ADD sentinel-dashboard.jar /app.jar

EXPOSE 8858

CMD echo "****** start run ... " & \
    java -Djava.security.egd=file:/dev/./urandom \
    -Dauth.username=${SENTINEL_AUTH_USERNAME} -Dauth.password=${SENTINEL_AUTH_PASSWORD} \
    -Dnacos.server-addr=${NACOS_SERVER_ADDR} -Dnacos.namespace=${NACOS_NAMESPACE} -Dnacos.group=${NACOS_GROUP} \
    -Dnacos.username=${NACOS_USERNAME} -Dnacos.password=${NACOS_PASSWORD} \
    -Dserver.port=8858 -Dcsp.sentinel.api.port=8719 -Dcsp.sentinel.dashboard.server=localhost:8858 -Dproject.name=sentinel-dashboard -jar /app.jar
