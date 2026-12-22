---
title: "ReentrantLock源码分析-------lock流程"
date: 2020-02-23T01:09:42+08:00
categories: [Java]
tags: [java, ReentrantLock, 锁, 后端, jdk源码]
csdnId: 104453650
source: https://blog.csdn.net/Box_clf/article/details/104453650
---

突然觉得看源码也会上瘾，看了这么久的jdk源码，有时候看了就忘了，忘了又看。虽然每次的目的还是为了面试准备，但是有现在慢慢觉得看源码看着看着就会去想为什么会这么实现，为什么可以有这样的效果。可能是自己的求知欲越来越强了吧，不管怎么样，养成看源码的习惯还是不错。

废话不多说了，今天来分析一下ReentrantLock的lock方法的具体流程：

![](/img/csdn/48187d52af228d9e6ba35338.png)
