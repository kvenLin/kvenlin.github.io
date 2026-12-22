---
title: "如何将IDEA的Springboot项目打包到服务器进行后台运行"
date: 2018-04-23T19:12:19+08:00
categories: [Java/Spring]
tags: [intellij-idea, spring boot, linux]
csdnId: 79966542
source: https://blog.csdn.net/Box_clf/article/details/79966542
---

希望可以帮到刚刚用到服务器的初学者，对于踩坑走弯路我觉得还是去踩一些有价值的坑走一些技术含量的弯路会比较好，所以没必要浪费太多的时间在配置和环境搭建上。以上是我对自身实际的一些观点。

Springboot的部署服务器主要的几个步骤就是:1.打包项目---&gt;2.部署到服务器---&gt;3.后台运行项目

## 1.打包项目：

首先确保你的项目完整，然后在Maven Projects中选中package右键点击Run Maven Build，然后你会看到在运行框程序正在打包。打包默认是你最初建项目时选中的jar工程。

![](/img/csdn/603ccfd3bab217912df2e20c.png)

当运行框出现BUILD SUCCESS说明你的项目已经打包成功了。

![](/img/csdn/dd7571ece556682c2b9b4c39.png)

打包好的jar包是在项目的target文件夹下

![](/img/csdn/81355c39a3cee85dc0521ce2.png)

而我们需要上传到服务器进行部署的项目就是.jar项目文件。

## 2.部署到服务器

首先你要有一台服务器，现在腾讯云和阿里云都还是不错的，对于学习用的话可以去花点钱去租一个便宜的。光有服务器还是不够的，该有的环境还是要有的，首先就是把JDK下了。部署Springboot项目的话就不用下载tomcat了，Springboot内嵌了tomcat,如果是之后还要部署其他项目，也可提前把tomcat下了。

然后就是更改服务器的安全组的规则，实际就是打开一些必要的端口（例如：8080，8081等），不然就算项目跑起来了外网也是访问不到的。

腾讯云：

![](/img/csdn/bf59cec61b1e9a89075e966e.png)

进入修改规则后对需要开放的端口进行配置

![](/img/csdn/be5930017b80b6893c1fb6be.png)

上传项目到服务器的话我是用的软件连接服务器进行上传到指定文件夹的，我是ubuntu的系统，软件里面直接下载就可以了。

![](/img/csdn/92fe5692405d12c9d06c52e6.png)

方式有很多也可用终端连接服务器进行文件的上传。具体的方法建议百度，这里就不多说了。

## 3.后台运行项目

首先找都自己上传的文件的具体位置

![](/img/csdn/abc18da4ec52abd10f084d2c.png)

然后使用命令：

nohup java -jar waimaiurl-0.0.1-SNAPSHOT.jar &gt;/home/ubuntu/clf/test.log&gt;&amp;1&amp;

nohup java -jar 项目名称.jar &gt;/路径名称/输出的日志名称.log&gt;&amp;1&amp;

![](/img/csdn/ec5357a6998702ddcb74f642.png)

然后可以直接进行IP端口进行访问也可以使用命令进行查看是否项目已经后台运行。

进程查看的命令：ps -ef

![](/img/csdn/50b49a5619231d286f75505e.png)

可以看到项目的进程号13803正在运行。

如果需要停止项目的运行直接使用命令：kill 13803(进程号)
