---
title: "SpringBoot 属性配置解析"
date: 2023-12-06T23:49:09+08:00
categories: [Java/Spring]
tags: [spring boot, 后端, java, 属性配置解析, SpringBoot源码解析]
csdnId: 134843922
source: https://blog.csdn.net/Box_clf/article/details/134843922
---

## 属性配置介绍

spring官方提供的17中属性配置的方式

![](/img/csdn/92ce88ac0b8a1f970b32b33d.png)

1.  Devtools全局配置
2.  测试环境@TestPropertySource注解
3.  测试环境properties属性
4.  命令行参数
5.  SPRING\_APPLICATION\_JSON属性
6.  ServletConfig初始化参数
7.  ServletContext初始化参数
8.  JNDI属性
9.  JAVA系统属性
10.  操作系统环境变量
11.  RandomValuePropertySource随机值属性
12.  jar包外的application-{profile}.properties
13.  jar包内的application-{profile}.properties
14.  jar包外的application.properties
15.  jar包内的application.properties
16.  @PropertySource绑定配置
17.  默认属性

## Spring Aware介绍

### Aware介绍

-   Spring框架优点：Bean感知不到容器的存在
-   使用场景：需要使用Spring容器的功能资源
-   引入缺点：Bean和容器强耦合

### 常用Aware

![](/img/csdn/204e888721e13b34eb24f050.png)

### Aware调用

![](/img/csdn/69b98319c334d6090b9c77e7.png)

![](/img/csdn/c9695a8d74cc4a66542fdf0c.jpg)

### 自定义实现Aware

![](/img/csdn/264d13ac6cfc1ffa26b4926f.png)

```java
import org.springframework.beans.factory.Aware;

public interface MyAware extends Aware {

    void setFlag(Flag flag);

}
```

```java
@Component
public class MyAwareProcessor implements BeanPostProcessor {

    private final ConfigurableApplicationContext configurableApplicationContext;

    public MyAwareProcessor(ConfigurableApplicationContext configurableApplicationContext) {
        this.configurableApplicationContext = configurableApplicationContext;
    }

    @Override
    public Object postProcessBeforeInitialization(Object bean, String beanName) throws BeansException {
        if (bean instanceof Aware) {
            if (bean instanceof MyAware) {
                ((MyAware) bean).setFlag((Flag) configurableApplicationContext.getBean("flag"));
            }
        }
        return bean;
    }
}
```

## Environment解析

![](/img/csdn/deca09e07f165c5d9eb68d4f.jpg)

### getOrCreateEnvironment

-   添加servletConfigInitParams属性集
-   添加servletContextInitParams属性集
-   添力Jndi属性集
-   添加systemProperties属性集
-   添加systemEnvironment属性集

### configureEnvironment

-   添加defaultProperties厲性集
-   添加commandLineArgs属性集

### listener.environmentPrepared

-   添加spring\_application\_json属性集
-   添加vcap属性集
-   添加random属性集
-   添加application-profile.(properties | yml)属性集

### ConfigurationPropertySources.attach

-   添加configurationProperties属性集

### ConfigurationClassParser

-   添加@PropertySources属性集

## Spring profile介绍

将不同的参数配置绑定在不同的环境

### 默认使用

-   `application.properties`
-   `application-default.properties`

### 激活profile

-   `spring.profiles.active`\=xx
-   `spring.profiles.active`与`default`互斥(即配置active后`application-default.properties`会失效)

## Spring profile原理解析

### 源码流程解析

![](/img/csdn/236fa5179f5340fa54292d0f.jpg)

### 处理入口

![](/img/csdn/3a4ab67d2fd2e8fa9b25bdd7.png)

### initializeProfiles逻辑

![](/img/csdn/fa0d90aa3635dbde2a4df318.png)

### profiles处理

![](/img/csdn/e51a7e69d74339b82e9b20c8.png)

### profile处理逻辑

![](/img/csdn/ccb28c12ba1129c6b4d4c0e8.png)

### Load逻辑

![](/img/csdn/d2be9a2626e6ad337086d72f.png)

### addLoadedPropertySources

![](/img/csdn/d2512ef3e86794d9e029ec79.png)

## 面试题

-   SpringBoot属性配置方式有哪些？
-   介绍下Spring Aware的作用及常见的有哪些？
-   Spring Aware注入原理？
-   动手写一个Spring Aware?
-   Environment对象是如何加载属性集的？
-   部分属性集如spring\_application\_json何时被加载的？
-   介绍下Spring Profile?常用配置方式？
-   Spring Profile配置方式有哪些注意事项，为什么？
-   Spring Profile处理逻辑？
