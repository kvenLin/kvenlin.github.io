---
title: "SpringBoot和SpringCloud下的ContextRefreshedEvent事件踩坑"
date: 2020-04-01T22:05:46+08:00
categories: [Java/Spring]
tags: [spring boot, spring cloud, java, question]
csdnId: 105256645
source: https://blog.csdn.net/Box_clf/article/details/105256645
---

# 前言

由于之前的项目时SpringBoot的一体项目,后续想对项目进行微服务的重构,然而在重构的时候发现SpringCloud下的ContextRefreshedEvent事件触发的顺序和原本项目触发的顺序不一样。

# 踩坑

首先上代码: 原本的逻辑是在事件触发的时候为了避免重复触发所以加了一个判断条件,只有在第一次context==null的情况下才会执行对应的逻辑代码。（实际上不加判断条件貌似也没有重复触发，但是只是为了更加保险所以加了一个判断）。

```java
@Component
public class NettyBooter implements ApplicationListener<ContextRefreshedEvent> {

    @Override
    public void onApplicationEvent(ContextRefreshedEvent event) {
        //判断容器是否为空
        if (event.getApplicationContext().getParent() == null) {
            try {
                WSServer.getInstance().start();
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}
```

这里在SpringBoot项目下第一次进入debug得到的context的确是为null

![](/img/csdn/fd56a3547c8c354cc45cc294.png)

然后再将原有的代码移至SpringCloud项目中第一次触发时居然是在context已经构建的情况下,这里就导致之前的代码没有被执行。

感觉很奇怪,ContextRefreshedEvent事件是在context创建或context刷新时被触发,为什么在SpringCloud项目中第一次被触发时得到的是已经被创建好的AnnotationConfigApplicationContext。期望大佬可以讲解一下。

![](/img/csdn/6b4b813ac97e78a073234f5c.png)
