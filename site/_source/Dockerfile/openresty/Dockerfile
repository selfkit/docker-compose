FROM openresty/openresty:192.0.2.2-3-bullseye-fat

EXPOSE 80 443
ENV TZ=Asia/Shanghai

RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo '$TZ' > /etc/timezone

COPY ./htmldef /usr/local/openresty/nginx/html
COPY ./htmlcust /usr/local/openresty/nginx/htmlcust
COPY ./conf/default.conf /etc/nginx/conf.d/default.conf
COPY ./mconf/nginx.conf /usr/local/openresty/nginx/conf/nginx.conf

