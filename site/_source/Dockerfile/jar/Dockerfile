FROM azul/zulu-openjdk:17
LABEL maintainer="tan"


ENV TZ=Asia/Shanghai



RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo '$TZ' > /etc/timezone



WORKDIR /app
ENV PARAMS=""
ENV JAVA_OPTS="-Xms512m  -Xmx1024m -Xmn1024m"
ENV JAVA_OPTS_ENCODING=" -Dfile.encoding=UTF-8 "



EXPOSE 9009

ENTRYPOINT ["sh","-c","java $JAVA_OPTS $JAVA_OPTS_ENCODING -jar ./app.jar $PARAMS"]

