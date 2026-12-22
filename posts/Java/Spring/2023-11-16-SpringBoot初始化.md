---
title: "SpringBoot初始化"
date: 2023-11-16T00:50:13+08:00
categories: [Java/Spring]
tags: [spring boot, java, 后端, SpringBoot源码解析]
csdnId: 134432461
source: https://blog.csdn.net/Box_clf/article/details/134432461
---

# Springboot启动流程

-   框架初始化

-   -   配置资源加载器
    -   配置primarySources
    -   应用环境检测
    -   配置系统初始化器
    -   配置应用监听器
    -   配置main方法所在类

![](/img/csdn/99f320b389041da2e77620d2.png)

-   框架启动

![](/img/csdn/57799fcc54ab0aa99c15923c.png)

-   自动化装配

![](/img/csdn/9abede9d33da48144f7c2fb7.png)

# 初始化器解析

## 概览

-   类名: ApplicationContextInitializer
-   介绍：Spring容器刷新之前执行的一个回调函数
-   **作用: 向Spring Boot容器中注册属性**
-   使用: 继承接口自定义实现

### 实现方式1

-   实现ApplicationContextInitializer接口
-   spring.factories内填写接口实现

-   -   key值: `org.springframework.context.ApplicationContextInitializer`
    -   value值为自定义初始化器的全类名

```java
@Order(1)
public class FirstInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment environment = applicationContext.getEnvironment();
        environment.setRequiredProperties("mooc");
//        Map<String, Object> map = new HashMap<>();
//        map.put("key1", "value1");
//        MapPropertySource mapPropertySource = new MapPropertySource("firstInitializer", map);
//        environment.getPropertySources().addLast(mapPropertySource);
//        System.out.println("run firstInitializer");
    }
}
```

resources/META-INF/spring.factories编写添加:

```bash
org.springframework.context.ApplicationContextInitializer=com.mooc.sb2.initializer.FirstInitializer
```

### 实现方式2

-   实现ApplicationContextInitializer接口
-   在springApplication类初始后设置进去

```java
@Order(2)
public class SecondInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment environment = applicationContext.getEnvironment();
        Map<String, Object> map = new HashMap<>();
        map.put("key2", "value2");
        MapPropertySource mapPropertySource = new MapPropertySource("secondInitializer", map);
        environment.getPropertySources().addLast(mapPropertySource);
        System.out.println("run secondInitializer");
    }
}
```

设置:

```java
@SpringBootApplication
@MapperScan("com.mooc.sb2.mapper")
public class Sb2Application {

	public static void main(String[] args) {
//		SpringApplication.run(Sb2Application.class, args);
		SpringApplication springApplication = new SpringApplication(Sb2Application.class);
		springApplication.addInitializers(new SecondInitializer());
		springApplication.run(args);
	}

}
```

### 实现方式3

-   实现ApplicationContextInitializer接口
-   application.properties内填写接口实现

-   -   key: `context.initializer.classes`
    -   value值为自定义初始化器的全类名

```java
@Order(3)
public class ThirdInitializer implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext applicationContext) {
        ConfigurableEnvironment environment = applicationContext.getEnvironment();
        Map<String, Object> map = new HashMap<>();
        map.put("key3", "value3");
        MapPropertySource mapPropertySource = new MapPropertySource("thirdInitializer", map);
        environment.getPropertySources().addLast(mapPropertySource);
        System.out.println("run thirdInitializer");
    }
}
```

```text
context.initializer.classes=com.mooc.sb2.initializer.ThirdInitializer
```

### 注意事项

-   都要实现ApplicationContextInitializer接口
-   Order值越小越先执行
-   applicantion.properties中定义的优先于其他方式

## 工厂加载机制

### SpringFactoriesLoader介绍

-   框架内部使用的通用工厂加载机制
-   从classpath下多个jar包特定的位置读取文件并初始化类
-   文件内容必须是kv形式，即properties类型
-   key是全限定名(抽象类 | 接口）、value是实现，多个实现用','分隔

![](/img/csdn/d943f028bd1e7efbcf730fe2.png)

### loadFactories流程

![](/img/csdn/0f86c6a5cf6fa2d6f65b4e24.png)

源码具体流程:

![](/img/csdn/65c441bb4a1cb18440cf1440.jpg)

## 系统初始化器解析

### 作用

-   上下文刷新即refresh方法之前调用
-   用来编码设置一些属性变量通常用在web环境中
-   可以通过实现Order接口来进行排序

![](/img/csdn/266784b2abffd11be11478d4.png)

## 初始化器总结流程

![](/img/csdn/288a1b4ceb0c24153b3ad939.png)

![](/img/csdn/79eb389a4cddd0925eb47311.png)

三种方式:

-   定义在`spring.factories`文件中被`SpringFactoriesLoader`发现注册
-   SpringApplication初始化完毕后手动添加
-   定义成环境变量被`DelegatingApplicationContextInitializer`发现注册

所以为什么`application.properties`中的初始化器不管定义为Order为多少都是最先被加载,因为`DelegatingApplicationContextInitializer`中的Order设置的是0, 优先加载的始终是`DelegatingApplicationContextInitializer`中的初始化器

最后推荐使用`spring.factories`的方式定义初始化器

![](/img/csdn/8e99e55fbfe872374345f624.png)

## 面试题

-   介绍下SpringFactoriesLoader?

-   -   就是一个SpringBoot的一个工厂加载类, 用它来完成我们扩展点的实现的载入

-   SpringFactoriesLoader如何加载工厂类？

-   -   读取指定路径下的指定文件(META/spring.factories文件),将他们读取成一个properties对象,依次遍历我们的文件内容,将其组装成我们的类名以及对应的实现来依次遍历它, 通过Order进行排序

-   系统初始化器的作用?

-   -   SpringBoot容器的一个回调接口, 可以通过它以编码形式的定义我们容器中的属性

-   系统初始化器的调用时机?

-   -   是在**SpringBoot.run()**方法当中的**prepareContext()**中的**applyInitializers()**方法中进行调用的

-   如何自定义实现系统初始化器?

-   -   上面三种实现方式

-   自定义实现系统初始化器有哪些注意事项?

-   -   主要是Order值的大小排序问题, 以及不同的实现方式导致Order值失效的问题
