---
title: "SpringBoot mybatis-starter解析"
date: 2024-04-01T22:43:15+08:00
categories: [Java/Spring]
tags: [mybatis, spring boot, java, SpringBoot源码解析]
csdnId: 137249425
source: https://blog.csdn.net/Box_clf/article/details/137249425
---

## mybatis-starter使用指南

-   自动检测工程中的DataSource
-   创建并注册`SqlSessionFactory`实例
-   创建并注册`SqlSessionTemplate`实例
-   自动扫描mappers

## mybatis-starter原理解析

### 注解类引入原理

![](/img/csdn/4fed39bd71a95c76533fb81e.png)

查看对应的`autoconfigure`包

![](/img/csdn/9524ee26f6eb5771256e001b.png)

`MybatisLanguageDriverAutoConfiguration` 主要是协助使用注解来配置SQL语句的

![](/img/csdn/03847581ef66597df6aa4295.png)

`@Configuration`: 标志为配置类

`@ConditionalOnClass`和`@ConditionalOnSingleCandidate`都是生效条件: `SqlSessionFactory.class` ,`SqlSessionFactoryBean.class`, `DataSource.class`

`@EnableConfigurationProperties`: 使`mybatis`前缀的properties的配置生效

`@AutoConfigureAfter`:

-   保证在`DataSourceAutoConfiguration.class`和`MybatisLanguageDriverAutoConfiguration.class`两个配置类之后生效
-   `DataSourceAutoConfiguration`: 对数据源做配置
-   `MybatisLanguageDriverAutoConfiguration`: 主要是协助使用注解来配置SQL语句的

`MybatisAutoConfiguration` 的主要作用是注入两个Bean: `SqlSessionFactory`和`SqlSessionTemplate`

![](/img/csdn/282b8dc0232dd6c3e2ab8591.png)

### 配置类源码解析

![](/img/csdn/639b38d15df86341e06a7400.jpg)

### 关键类注入

![](/img/csdn/748146a4251edefded84a790.png)

### Mapper类扫描

![](/img/csdn/3a907475de32f2caa8fe36c3.png)

### Mapper类生成

![](/img/csdn/dcfbf46885828b449e3705fb.png)

### Mapper类执行

![](/img/csdn/c5a2c2e1327da9c78bc5ecb2.png)
