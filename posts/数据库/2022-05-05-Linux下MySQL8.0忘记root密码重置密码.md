---
title: "Linux下MySQL8.0忘记root密码重置密码"
date: 2022-05-05T22:49:43+08:00
categories: [数据库]
tags: [linux, mysql, linux配置, 后端]
csdnId: 124599166
source: https://blog.csdn.net/Box_clf/article/details/124599166
---

# 1.修改MySQL设置为免密

> sudo vim /etc/mysql/mysql.conf.d/mysqld.cnf

在\[mysqld\]后的段中加上一句：skip-grant-tables

![](/img/csdn/2f4bda6c1532864f1b53e73a.png)

修改后保存退出:wq

# 2.重启服务

> sudo service mysql restart

# 3.进入MySQL修改密码

终端直接输入:

> mysql

回车, 免密进入

切换mysql库

> use mysql

刷新权限

> flush privileges;

![](/img/csdn/28590a606144b73425f65f9f.png)

修改密码

> ALTER USER 'root'@'%' IDENTIFIED BY 'new\_passowrd';

修改后退出 mysql

![](/img/csdn/2b6c652c10342a126b31d70b.png)

# 4.最后还原配置重启服务

删掉之前加的一行配置

> sudo vim /etc/mysql/mysql.conf.d/mysqld.cnf

重启服务

> sudo service mysql restart
