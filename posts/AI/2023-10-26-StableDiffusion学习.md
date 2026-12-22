---
title: "StableDiffusion学习"
date: 2023-10-26T00:46:05+08:00
categories: [AI]
tags: [AI作画, stable diffusion, AIGC]
csdnId: 134046720
source: https://blog.csdn.net/Box_clf/article/details/134046720
---

# 模型推荐

-   majicMIX realistic 麦橘写实(写实近景人像): [https://civitai.com/models/43331/majicmix-realistic](https://civitai.com/models/43331/majicmix-realistic)
-   DreamShaper(各种画风, 比较全能): [https://civitai.com/models/4384/dreamshaper](https://civitai.com/models/4384/dreamshaper)
-   LOFI (更精致人像面部): [https://civitai.com/models/9052?modelVersionId=146253](https://civitai.com/models/9052?modelVersionId=146253)
-   NeverEnding Dream (2.5D模型, 人像的独特审美): [https://civitai.com/models/10028/neverending-dream-ned](https://civitai.com/models/10028/neverending-dream-ned)

搜索:

![](/img/csdn/6f197242549274c70a77c378.png)

![](/img/csdn/751dae825e98725c2dd3b3c0.png)

# 文生图

## 提示词

使用英文的`,`逗号进行分割, 所有的提示词主要分为几个大类

![](/img/csdn/993a118cdc9dc49ef8986879.png)

### 人物及主体特征

-   服饰穿搭 white dress
-   发型发色 blonde hair, long hair
-   五启特点 small eyes, big mouth
-   面部表情 smiling
-   肢体动作 stretching arms

### 场景特征

-   室内、室外 indoor / outdoor
-   大场景 forest, aity, street
-   小细节 troe, bush, white flower

### 环境光照

-   白天黑夜 day / night
-   特定时段 morning, sunset
-   光环境 sunlight, bright, dark
-   天空 blue sky, starry sky

### 补充：画幅视角

-   距离 close-up, distant
-   人物比例 full body, upper body
-   观察视角 from above, view of back
-   镜头类型 wide angle, Sony A7 III

### 画质&amp;画风提示词

![](/img/csdn/e4f84927427b0f92a2dd5a71.png)

-   通用高画质 best quality, ultra-detailed, masterpiece, hires, 8k
-   特定高分 辨率类型 extremely detailed CG unity 8k wallpaper (超精细的8KUnit游双CC), unreal engine rendered (虚幻引擎渲染）
-   插画风 illustration, painting, paintbrush
-   二次元 anime, comic, game CG
-   写实系列 photorealistic, realistic, photograph

### 如何写提示词

按照模版进行修改

![](/img/csdn/91a6fc583e660984d3643105.png)

### 提示词权重分配

当描述词有想要的东西,但是画面结果不满足时, 可以适当修改权重

![](/img/csdn/3348341729310e3e702d5a89.png)

但是不建议修改超过2,一般修改1.x就足够了,权重过大可能会导致画面扭曲

![](/img/csdn/c81a89fc95ff455c31915d2e.png)

### 反向提示词

一般可以抄作业

```text
NSFW, (worst quality:2), (low quality:2), (normal quality:2), lowres, normal quality, ((monochrome)), ((grayscale)), skin spots, acnes, skin blemishes, age spot, (ugly:1.331), (duplicate:1.331), (morbid:1.21), (mutilated:1.21), (tranny: 1.331), mutated hands, (poorly drawn hands:1.5), blurry, (bad anatomy:1.21), (bad proportions:1.331), extra limbs, (disfigured:1.331), (missing arms:1.331), (extra legs:1.331), (fused fingers:1.61051), (too many fingers:1.61051), (unclear eyes: 1.331), lowers, bad hands, missing fingers, extra digit,bad hands, missing fingers, ((extra arms and legs))),
```

```text
nsfw, paintings, cartoon, anime, sketches, worst quality, low quality, normal quality, lowres, watermark, monochrome, grayscale, ugly, blurry, Tan skin, dark skin, black skin, skin spots, skin blemishes, age spot, glans, disabled, bad anatomy, amputation, bad proportions, twins, missing body, fused body, extra head, poorly drawn face, bad eyes, deformed eye, unclear eyes, cross-eyed, long neck, malformed limbs, extra limbs, extra arms, missing arms, bad tongue, strange fingers, mutated hands, missing hands, poorly drawn hands, extra hands, fused hands, connected hand, bad hands, missing fingers, extra fingers, 4 fingers, 3 fingers, deformed hands, extra legs, bad legs, many legs, more than two legs, bad feet, extra feets, badhandv4, easynegative, FastNegativeV2, negative_hand-neg,ng_deepnegative_v1_75t, verybadimagenegative_v1.3
```

### 辅助提示词网站

[AI绘画提示词生成器 - 一个工具箱 - 好用的在线工具都在这里！](http://www.atoolbox.net/Tool.php?Id=1101)

[AI词汇加速器 AcceleratorI Prompt](https://ai.dawnmark.cn/)

## 图像参数

![](/img/csdn/264fca99d2ad8c50de7f1dc3.png)

### 采样方法

Euler: 适合插画风格

DPM2和2M Karras: 速度较快

SDE Karras: 细节较为丰富

带有`+`的算法都是改进过了的算法,推荐使用,相对于其他的更稳定

当然使用模型的时候也有可能有特定的推荐的算法, 根据模型作者的提示进行使用就好

![](/img/csdn/ac1973de35bbfadc98af1ba5.png)

迭代步数: 一般20就足够了, 考虑算力充足高精度的可以设置为30-40

宽高调节图像分辨率, 需要注意分辨率过大可能导致图像出现多人,多只手,多只腿的情况

![](/img/csdn/77ee11b83f762f2004fe68eb.png)

可以在生成低分辨率的图片后再进行设置高分辨率修复, 再次进行生成即可得到高分辨率的图像

![](/img/csdn/1df89adaceb02495a11f16ba.png)

随机数: 控制画面内容一致性的重要参数

批次和单批数量: 建议可以调整生成批次数量, 这样AI就会一直进行生成, 但是如果单批数量调大可能导致爆显存, 所以建议调整为少量多次进行生成

![](/img/csdn/adbdbe682e236e0818d4332b.png)

## 高清修复

推荐使用`R-ESRGAN4x+`,如果是二次元则使用下面带`Anime6B`的

![](/img/csdn/080cfa7c1ab02148b4e4cbd0.png)

图生图中的放大

SD upscale 是将图片拆分为4分进行放大,降低算力压力, 每一块进行放大后最后再合成一张完整的图, 512+64=576, 64即为拼接的融合的像素,这里是避免直接拼接导致融合的有拼接的差异

![](/img/csdn/591d365966929edb25f8cab3.png)

后期处理中也可以放大, 但是这里相当于是重绘幅度为0的放大

![](/img/csdn/93ba1e2e41efb73ba737d76d.png)

# 进阶绘画

## Embeddings

大小: 几十K

嵌入式向量, 如果说大模型是一个字典, 那么Embeddings就是书签, 可以快速精准找到组合的词,从而达到大模型能更好的呈现多种特征

通俗说,实际上就是用于人像的固定

下载文件后放在`embeddings`文件中

![](/img/csdn/d3bfbe06a9689b17d8400fa1.png)

只需要正向提示词中使用触发关键词即可

![](/img/csdn/35e38e4e8d6e5c3eaacc0178.png)

除了触发关键词, 描述一张`Embeddings`原有的特征可以更准确的展现出来

如果不知道怎么描述可以使用图生图的反推提示词进行反推后再使用,推荐DB更快更准确

![](/img/csdn/5e48d5e7a16fbe0d723f5b29.png)

## LoRa

如果说`Embeddings`是书签, 那么`LoRa`就是夹在字典里面的彩页,直接写明了某个物体的特征

触发方式: `<lora:名称>`

## Hypernetwork

实现的效果和`LoRa`差不多, `LoRa`是传单, 那么`Hypernetwork`就是一个小卡片

但是`Hypernetwork`一般用于改善整体风格

# 扩展推荐

## 推荐安装

![](/img/csdn/b1d9d254a2130b212ec2de03.png)

![](/img/csdn/3af4b3c47e68cc0554ea3413.png)

## 必备插件

![](/img/csdn/a7214fbe114b6924e6214b85.png)

反推插件使用: 比起之前的根据图片反推提示词这个更友好,能够清晰的知道哪些提示词我们是必须要的哪些是不太需要的

![](/img/csdn/4c98c58cde00d8db31a113f2.png)

第一次使用会帮我们下载一个模型

![](/img/csdn/096867e2f809ea1c7cddc1a0.png)

## 提示词插件

下载中译英词库:[SD - WebUI 资源站](http://www.114514123.xyz/WebUI/Tag)

使用教程:

[External Player - 哔哩哔哩嵌入式外链播放器](https://player.bilibili.com/player.html?bvid=BV1Bg4y1H7Tq&autoplay=0)

## 放大插件

更好的放大效果

![](/img/csdn/97b650b7b857ad27915558e0.png)

![](/img/csdn/be03e22029e2658bb6427c78.png)

# LoRa

## 使用方式

下载插件

![](/img/csdn/3bf4e3b1294691b61201d852.png)

这样就可以直接在文生图中选择LoRa模型设置不同的权重

![](/img/csdn/2f76c1a650ebb3d5b869ff36.png)

查看具体的模型:

![](/img/csdn/a2cf07c8dfac038e6fc2d3db.png)

同目录下放入同名的png文件就可以设置封面

![](/img/csdn/f33732bae63a0a4299897af2.png)

## LoRa分类

![](/img/csdn/e9f9c9ee35865f885d9c972b.png)

## 使用思路

某一个LoRa风格只想要局部满足, 那么可以先在文生图画好后再到局部重绘进行画LoRa的部分

# ControlNet

## 原理

![](/img/csdn/2e44b9c0119974c0a9fed39b.png)

![](/img/csdn/e6a28df82286fa3979331218.png)

## 模型

早期推荐模型:

![](/img/csdn/be8941d69ee5ab5f1e3e29de.png)

## 多重控制网分析

设置中修改为添加多个ControlNet Unit

![](/img/csdn/859f604801ff9cdeed00c471.png)

`OpenPose + depth`可以实现姿态的控制和位置关系的控制,结合到一起可以更好的让模型理解想要的姿势中肢体的空间位置
