FROM centos:7.6.1810


ENV MYPATH /usr/local

ENV TZ=Asia/Shanghai


RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo '$TZ' > /etc/timezone

WORKDIR /app

RUN yum -y update
RUN yum -y install pcre-devel openssl-devel gcc curl
RUN yum -y install vim
RUN yum -y install net-tools
RUN yum -y install glibc.i686



ADD jdk-8u391-linux-x64.tar.gz /usr/local/
RUN mv /usr/local/jdk1.8.0_391 /usr/local/java
ENV JAVA_HOME /usr/local/java
ENV CLASSPATH .:$JAVA_HOME/jre/lib/rt.jar:$JAVA_HOME/lib/dt.jar:$JAVA_HOME/lib/tools.jar



ADD nginx/openresty.repo /etc/yum.repos.d/openresty.repo
RUN yum clean all
RUN yum check-update
RUN yum install -y openresty


ADD nginx/html /usr/local/openresty/nginx/html
ADD nginx/conf/nginx.conf /usr/local/openresty/nginx/conf/nginx.conf
ADD nginx/conf/nginx.def.conf /app/nginx/conf.d/nginx.def.conf

ENV PATH $PATH:$JAVA_HOME/bin:/usr/local/openresty/nginx/sbin

EXPOSE 80
EXPOSE 443


RUN echo "---------- env ----------" >> /app/container_log.txt
RUN  { java -version 2>&1; }  >> /app/container_log.txt
RUN  { nginx -v 2>&1; }    >> /app/container_log.txt
RUN echo "---------- success ------" >> /app/container_log.txt


CMD cat /app/container_log.txt &&  /usr/local/openresty/nginx/sbin/nginx  -g  'daemon off;'
