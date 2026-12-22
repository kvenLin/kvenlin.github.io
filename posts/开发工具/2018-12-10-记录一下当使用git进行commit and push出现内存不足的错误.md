---
title: "记录一下当使用git进行commit and push出现内存不足的错误"
date: 2018-12-10T16:08:57+08:00
categories: [开发工具]
tags: [idea]
csdnId: 84941597
source: https://blog.csdn.net/Box_clf/article/details/84941597
---

[参考的解决方案](https://intellij-support.jetbrains.com/hc/en-us/community/posts/115000013384-IntelliJ-Idea-2016-memory-problems-on-OSX)

问题出现的情景：

在学习jdk源码时对源码进行commit and push时发现检索的很慢,并且最后报出了内存不足的错误。

![](/img/csdn/2181106c90c07d049889375b.png)

解决的方法：

1.对custom properties进行修改

![](/img/csdn/cae6eecf5ac5d553b4581a22.png)

2.然后在文件中添加一项参数配置：

```text
vcs.log.index.git=off
```

![](/img/csdn/403c273ed04b7b17c53d92b0.png)

最后再次对仓库进行commit and push，发现没有再出现报错的情况
