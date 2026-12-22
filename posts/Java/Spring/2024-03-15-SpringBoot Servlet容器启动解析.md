---
title: "SpringBoot Servlet容器启动解析"
date: 2024-03-15T00:14:49+08:00
categories: [Java/Spring]
tags: [spring boot, java, 后端, SpringBoot源码解析]
csdnId: 136725511
source: https://blog.csdn.net/Box_clf/article/details/136725511
---

## 介绍

容器架构

![](/img/csdn/efd614d5225aaf173c79c70d.png)

容器处理请求

![](/img/csdn/84eccd8448bdd64f2f50bc3d.png)

## 容器启动全局流程解析

![](/img/csdn/df679422ebf330230fafc76e.jpg)

### 启动前准备

![](/img/csdn/9947b7f28ddb013b8defda2e.png)

![](/img/csdn/5f899a5846ebf89e76240026.png)

### WebServer创建入口

![](/img/csdn/f7f8b700bb2822bfceb110e6.png)

### WebServer创建

![](/img/csdn/4338c7c669d57cf7aa6386f9.png)

### Servlet启动

![](/img/csdn/956ca1166a93797b15a15425.png)

## Web容器工厂类加载解析

![](/img/csdn/8057e2575532b5cb7628ef80.jpg)

## Web容器个性化配置

### 属性注入

![](/img/csdn/edf1c2f49abdc68e996cbb4a.png)

### 工厂类初始化

![](/img/csdn/5ae3fc4bd90eec70c4e0cb1d.png)

### BeanPostProcessor方法实现

![](/img/csdn/e7991dd7dcca4757360e4a09.png)

### 定制化流程

![](/img/csdn/8339737a8292390be0395717.png)

## 面试题

-   请描述下Servlet容器启动流程？
-   介绍下AutoConfigurationImportSelector的作用？
-   AutoConfigurationmportSelector何时被处理？
-   为何springboot框架默认启动的是tomcat容器？
-   请列举下常见的web容器自定义配置参数？
-   讲解下自定义配置参数生效的原理？
