---
title: "SpringBoot Bean解析"
date: 2023-11-30T01:04:53+08:00
categories: [Java/Spring]
tags: [spring boot, java, 后端, Bean解析, SpringBoot源码解析]
csdnId: 134702334
source: https://blog.csdn.net/Box_clf/article/details/134702334
---

# Bean解析

## IOC介绍

-   松耦合
-   灵活性
-   可维护

## 注解方式配置Bean

-   实现方式1: `@Component`声明,直接类上进行添加注解, 同时保证包扫描能扫到即可
-   实现方式2: 配置类中使用`@Bean`

```java
@Configuration
public class BeanConfiguration implements SuperConfiguration{

    @Bean("dog")
    Animal getDog() {
        return new Dog();
    }

}
```

-   实现方式3: 实现`FactoryBean`

```java
@Component
public class MyCat implements FactoryBean<Animal> {
    @Override
    public Animal getObject() throws Exception {
        return new Cat();
    }

    @Override
    public Class<?> getObjectType() {
        return Animal.class;
    }
}
```

使用时:

```java
@Autowired
@Qualifier("myCat")
private Animal animal;
```

-   实现方式4: 实现`BeanDefinitionRegistryPostProcessor`

```java
@Component
public class MyBeanRegister implements BeanDefinitionRegistryPostProcessor {
    @Override
    public void postProcessBeanDefinitionRegistry(BeanDefinitionRegistry registry) throws BeansException {
        RootBeanDefinition rootBeanDefinition = new RootBeanDefinition();
        rootBeanDefinition.setBeanClass(Monkey.class);
        registry.registerBeanDefinition("monkey", rootBeanDefinition);
    }

    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) throws BeansException {

    }
}
```

-   实现方式5: 实现`ImportBeanDefinitionRegistrar`

```java
public class MyBeanImport implements ImportBeanDefinitionRegistrar {

    @Override
    public void registerBeanDefinitions(AnnotationMetadata importingClassMetadata, BeanDefinitionRegistry registry) {
        RootBeanDefinition rootBeanDefinition = new RootBeanDefinition();
        rootBeanDefinition.setBeanClass(Bird.class);
        registry.registerBeanDefinition("bird", rootBeanDefinition);
    }
}
```

## 框架核心refresh方法解析

-   Bean配置读取加载入口
-   spring框架启动流程
-   重点面试

### 方法核心流程

![](/img/csdn/ec6934d6ef31243bdba5e540.jpg)

粗略图:

![](/img/csdn/aba448faa2005969a73cb085.jpg)

详解图:

![](/img/csdn/f5e3f8eaf38a00f1f097e5fc.jpg)

### prepareRefresh

-   设置容器状态
-   初始化属性设置
-   检查一下必备属性是否存在

### obtainFreshBeanFactory

-   设置beanFactory序列化id
-   获取beanFactory

### prepareBeanFactory

-   设置beanFactory的一些属性
-   添加后置处理器
-   设置忽略的自动装配接口
-   注册一些组件

### postProcessBeanFactory

-   子类重写以在BeanFactory完成创建后做进一步设置

### invokeBeanFactoryPostProcessors

![](/img/csdn/8fc2f7d7100d6caaba466afd.jpg)

步骤1:

![](/img/csdn/22ac4493986e920ae327a829.jpg)

步骤2:

![](/img/csdn/6f70d03df6a9329dd7b837a6.jpg)

步骤3: 基本跟步骤2一致

![](/img/csdn/edeefa602935785d5018d55a.jpg)

步骤4:

![](/img/csdn/0ecbd42c1c1f6b631dc80533.jpg)

总结:

-   调用`BeanDefinitionRegistryPostProcessor`实现向容器内添加bean的定义
-   调用`BeanFactoryPostProcessor`实现向容器内bean的定义的添加属性

### registerBeanPostProcessors

-   找到所有的`BeanPostProcessors`的实现
-   按照排序的接口排序后依次实现注册到容器内

### initMessageSource

-   初始化国际化相关属性

### initApplicationEventMulticaster

-   初始化事件广播器注册到容器中

### onRefresh

不同的子类作用不一样, 例如`ServletWebServerApplicationContext`的`onRefresh`方法只做一件事情就是创建Web容器

### registerListeners

-   向事件广播器进行注册事件监听器
-   派发早期事件

### finishBeanFactoryInitialization

-   初始化所有剩下的单实例bean

### finishRefresh

-   初始化生命周期处理器
-   调用生命周期处理器onRefresh方法
-   发布ContextRefreshedEvent事件
-   JMX相关的处理

### resetCommonCaches

-   事后的清理工作

## Bean实例化流程解析

主要是在`refresh`方法中的`finishBeanFactoryInitialization`实现的

![](/img/csdn/46b9eb3b851d12e9fb187041.png)

![](/img/csdn/9862fd4ddd3b1a2a12644336.jpg)

## BeanDefinition介绍

-   一个对象在Spring中描述,RootBeanDefinition是其常见实现
-   通过操作BeanDefinition来完成bean实例化和属性注入

![](/img/csdn/9651f15dc79a657dca79a992.png)

## 自定义创建bean

一般不需要,了解即可

![](/img/csdn/fc310d434694314a54e15d95.png)

```java
@Component
public class MyBeanPostProcessor implements InstantiationAwareBeanPostProcessor {

    @Override
    public Object postProcessBeforeInstantiation(Class<?> beanClass, String beanName) throws BeansException {
        if (beanName.equals("worker")) {
            return new Worker();
        }
        return null;
    }

    @Override
    public boolean postProcessAfterInstantiation(Object bean, String beanName) throws BeansException {
        if (beanName.equals("worker")) {
            Worker worker = (Worker) bean;
            worker.setName("wangwu");
        }
        return false;
    }
}
```

## 面试题

-   介绍一下ioc思想？
-   springboot中bean有哪几种配置方式分别介绍下？
-   bean的配貴你喜欢哪种方式？
-   介绍下refresh方法流程？
-   请介绍一个refresh中你比较熟悉的方法说出其作用？
-   介绍下bean实例化的流程？
-   说几个bean实例化的扩展点及其作用？
