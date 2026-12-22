---
title: "Mybatis的错误There is no getter for property named 'XXX' in 'class java.lang.String'"
date: 2018-09-08T11:56:43+08:00
categories: [Java/Spring]
tags: []
csdnId: 82527951
source: https://blog.csdn.net/Box_clf/article/details/82527951
---

碰到错误时发现一直在mepper的xml文件查询出错

一直提示如下错误

![](/img/csdn/ebb392b4cfa7c330715d3715.png)测试了一下发现只有单个的String参数的模糊匹配会遇到这个问题

解决方式:

1.模糊语句引用参数时:

将'%${XXX}%'换成'${\_parameter}'

2.dao层接口传入的参数前使用注解@Param

![](/img/csdn/dc092e8facdc1cd87dfd17bb.png)

**4.原因:**Mybatis默认采用ONGL解析参数，所以会自动采用对象树的形式取 string.xxx 值，如果没在在方法中定义,则会抛异常报错。
