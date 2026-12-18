FROM centos:7
ENV MYPATH /usr/local
WORKDIR $MYPATH

RUN yum -y install vim
RUN yum -y install net-tools
RUN yum -y install glibc.i686



EXPOSE 80

CMD echo $MYPATH
CMD echo "success ---------------- ok"
CMD /bin/bash

