FROM openresty/openresty:192.0.2.2-0-alpine-fat

LABEL maintainer="tan"

ENV TZ=Asia/Shanghai \
    JAVA_OPTS="-Xms512m -Xmx1024m -Xmn1024m -Dfile.encoding=UTF-8" \
    PARAMS="" \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8

RUN apk add --no-cache \
    openjdk17 \
    procps \
    curl \
    tzdata \
    bash \
    ttf-dejavu \
    fontconfig \
    supervisor \
    dos2unix \
    && fc-cache --force \
    && rm -rf /var/cache/apk/* \
    && ln -snf /usr/share/zoneinfo/$TZ /etc/localtime \
    && echo $TZ > /etc/timezone

WORKDIR /app

RUN mkdir -p /app/logs /etc/supervisor.d /app/lib /app/resources

RUN echo $'#!/bin/bash\n\
JAVA_CMD="java $JAVA_OPTS"\n\
$JAVA_CMD -jar /app/app.jar $PARAMS\n\
' > /app/start.sh && chmod +x /app/start.sh

RUN echo $'\
[supervisord]\n\
nodaemon=true\n\
\n\
[program:openresty]\n\
command=/usr/local/openresty/bin/openresty -g "daemon off;"\n\
autostart=true\n\
autorestart=true\n\
stderr_logfile=/app/logs/openresty.err.log\n\
stdout_logfile=/app/logs/openresty.out.log\n\
\n\
[program:java-app]\n\
command=/app/start.sh\n\
directory=/app\n\
autostart=true\n\
autorestart=true\n\
stderr_logfile=/app/logs/application.err.log\n\
stdout_logfile=/app/logs/application.out.log\
' > /etc/supervisor.d/supervisord.conf && dos2unix /etc/supervisor.d/supervisord.conf

COPY ./config/conf/default.conf /etc/nginx/conf.d/default.conf
COPY ./config/mconf/nginx.conf /usr/local/openresty/nginx/conf/nginx.conf
COPY ./config/htmldef /usr/local/openresty/nginx/html
COPY ./site /usr/local/openresty/nginx/site

RUN dos2unix /etc/nginx/conf.d/default.conf && \
    dos2unix /usr/local/openresty/nginx/conf/nginx.conf



COPY ./api/lib/ ./lib/
COPY ./api/resources/ ./resources/
COPY ./api/api-1.0-SNAPSHOT.jar ./app.jar

RUN find /app/resources -type f \( -name "*.yml" -o -name "*.yaml" -o -name "*.properties" -o -name "*.xml" \) -exec dos2unix {} \;


EXPOSE 80 443 7811

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor.d/supervisord.conf"]
