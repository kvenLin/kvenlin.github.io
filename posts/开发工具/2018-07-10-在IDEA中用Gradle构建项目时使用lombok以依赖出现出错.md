---
title: "在IDEA中用Gradle构建项目时使用lombok以依赖出现出错"
date: 2018-07-10T21:27:36+08:00
categories: [开发工具]
tags: []
csdnId: 80992121
source: https://blog.csdn.net/Box_clf/article/details/80992121
---

情景: 之情一直是使用Maven构建的项目并且导入依赖后都可以正常使用,但是在换成Gradle时出现了不论使用什么版本的lombok的依赖都会提示@Sl4j注解的log找不到,但是编辑界面是不会报错的,在运行时才会提示错误

![](/img/csdn/f70a045e5f3561f5c14ae3fa.png)

使用@Data注解时也出现不能找到get方法

![](/img/csdn/7c3494c4c0ec969df459c6ec.png)

解决方法:

更改IDEA中的设置,对应的annotation processing 勾选,表示注解可以执行,否则即使配置了注解也使用不了。

![](/img/csdn/b80ec47e69199888115ab039.png)
