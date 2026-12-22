---
title: "基于Springboot项目使用jconsole远程监控JVM"
date: 2019-03-08T15:25:43+08:00
categories: [Java/Spring]
tags: [jconsole, JVM]
csdnId: 88344631
source: https://blog.csdn.net/Box_clf/article/details/88344631
---

首先在服务器终端设置环境变量，主要是便于每次启动项目时使用：

```bash
export JAVA_OPTS='-Djava.rmi.server.hostname=你的服务器地址（公网ip） -Dcom.sun.management.jmxremote -Dcom.sun.management.jmxremote.port=8888 -Dcom.sun.management.jmxremote.rmi.port=8888 -Dcom.sun.management.jmxremote.authenticate=true -Dcom.sun.management.jmxremote.ssl=false'
```

参数解析：

1.  配置远程调用[主机地址](https://www.baidu.com/s?wd=%E4%B8%BB%E6%9C%BA%E5%9C%B0%E5%9D%80&tn=24004469_oem_dg&rsv_dl=gh_pl_sl_csd),即jar包运行所在系统的IP地址,不配置则默认使用hosts文件中的值：-Dcom.sun.management.jmxremote -Dcom.sun.management.jmxremote.port=8888
2.  指定JMX的运行端口,jconsole需要对接的既是该端口：-Dcom.sun.management.jmxremote.rmi.port=8888
3.  是否需要进行身份验证：-Dcom.sun.management.jmxremote.authenticate=true
4.  是否允许使用ssl方式接入：-Dcom.sun.management.jmxremote.ssl=false

导入环境变量后，用命令重新加载配置文件：source /etc/profile；可以直接将export命令写入profile文件最后，在加载文件便可以保持该环境变量一直生效。

切换到你服务器的jvm配置路径：/usr/lib/jvm/...

![](/img/csdn/3a54b88499daa72b72790072.png)

拷贝jmxremote.password.template文件到jmxremote.pwssword：

![](/img/csdn/76b114dbc7bc1ece43e04bd7.png)

添加写入权限：

![](/img/csdn/e81d8d42cd84180b0b6a5d5e.png)

然后对文件进行修改：vim jmxremote.password

取消最后两行的注释，保存退出。

这里默认的用户有monitorRole和controlRole，对应的密码分别是QED和R&amp;D

注意：这里的monitorRole只有读权限，而controlRole有读写权限

![](/img/csdn/6dfc340e0eb96e57de629c2b.png)

启动项目进行测试：

![](/img/csdn/c2d478b13f5ede48db30e58b.png)

客户端打开jconsole，输入对应的信息：

![](/img/csdn/95c1d4f1f42c91d4129e9bfc.png)

如果提示仍然是连接失败，需要对服务器开放端口进行检查查看端口是否正在监听，或者防火墙策略是否开放当前端口：

![](/img/csdn/ddb5e4f9028ac88137115879.png)

查看指定端口监听状态：sudo netstat -apn | grep java

可以看见8888端口正处于监听状态，则说明是防火墙的问题。可以使用iptables -F 命令关闭防火墙，也可以配置云服务器安全组打开指定的端口。

![](/img/csdn/88961e763c69fccba862a141.png)

再次尝试连接，连接成功：

![](/img/csdn/809391bc0c9c3a7adf4d8d53.png)
