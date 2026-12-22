---
title: "Hyperledger Fabric搭建链时遇到的问题及解决方案"
date: 2018-09-13T09:55:58+08:00
categories: [区块链]
tags: []
csdnId: 82588062
source: https://blog.csdn.net/Box_clf/article/details/82588062
---

使用make cryptogen命令遇到错误:

异常1:

![](/img/csdn/dfbb4fe86c183459026ef6bc.png)

首先查看自己的环境变量GOPATH配置是否正确:

保持GOPATH路径和项目路径一致

配置格式:(根据自己的实际路径进行配置)

![](/img/csdn/318f982858e97e6ba08c7450.png)

详细的环境配置参考上一篇博客:[Hyperledger Fabric1.0版本的环境搭建(初学者)\_小白能用hyperledger fabric吗-CSDN博客](/?csdn=82534469)

异常2:

更改GOPATH的路径后虽然路径是正确了但是依然提示找不到对应的文件或目录

![](/img/csdn/f26e25d5b1de77267300a8e9.png)

解决方案:

后来发现系统缺少对应的bin处理的软件

![](/img/csdn/229cb4d4734f8c6377d94fa8.png)

使用sudo apt install libtool-bin安装软件后再次执行make crypoten命令结果显示如下:

![](/img/csdn/9db5e360d2baaaee1c272d25.png)

这时表示已经编译成功了!
