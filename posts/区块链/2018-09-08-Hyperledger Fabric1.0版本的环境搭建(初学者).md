---
title: "Hyperledger Fabric1.0版本的环境搭建(初学者)"
date: 2018-09-08T23:42:01+08:00
categories: [区块链]
tags: []
csdnId: 82534469
source: https://blog.csdn.net/Box_clf/article/details/82534469
---

之前看很多博客都写的差不多但是有写细节性的东西并没有写,这里写一下自己的搭建过程中碰到的问题

参考的博客:[https://www.jianshu.com/p/e108cf655c0f](https://www.jianshu.com/p/e108cf655c0f)

搭建过程直接参考上面的博客

1.在clone号fabric的源码后就直接切换到v1.0.0,再按照上文中的方式使用脚本下载镜像是会有一个小问题

![](/img/csdn/1224dcb67d65f6d0a99206b1.png)

在上面这步操作后会缺少一个image,需要使用下面的命令进行拉取

docker pull hyperledger/fabric-baseos:x86\_64-0.3.1

拉取后所有镜像的显示如下图:

![](/img/csdn/ec5ad27aec9a95473ea4d6f7.png)2.然后就是在e2e\_cli/下使用./network\_setup.sh up命令前需要删除一个文件夹

否则会出现这样的错误:

![](/img/csdn/50fff10d1690eb4b085bbaa3.png)

实际上我开始没有注意早在一开始就抛了一个不能生成创世块的错误:

![](/img/csdn/600593e1bccf8a0cbc18a3ad.png)按照提示我发现之所以不能生成是因为对应的genesis.block是个文件夹而不是文件

![](/img/csdn/91036883685458e040beba79.png)

解决方法:使用命令进行删除genesis.block/

![](/img/csdn/414aedb01a82ec5c1ab5eb95.png)

然后再切回e2e\_cli/下运行脚本:./network\_setup.sh up mychannel

如果之前运行过脚本建议使用下面的命令将之前创建的容器删除再运行脚本:

杀死所有正在运行的容器

```bash
docker kill $(docker ps -a -q)
```

删除所有已经停止的容器

```bash
docker rm $(docker ps -a -q)
```

删除所有镜像

```bash
docker rmi $(docker images -q)
```

强制删除所有镜像

```bash
docker rmi -f $(docker images -q)
```

3.最后出现下图表示e2e测试项目运行成功

![](/img/csdn/091f41b4a662176b0f1fd30e.png)
