---
title: "M1本地部署Stable Diffusion"
date: 2023-10-26T00:47:05+08:00
categories: [AI]
tags: [stable diffusion]
csdnId: 134046738
source: https://blog.csdn.net/Box_clf/article/details/134046738
---

# 下载安装

参考博客: [在Mac上部署Stable Diffusion（超详细，AI 绘画入门保姆级教程）](https://blog.fanjunyang.zone/archives/ai-sd-mac)

安装需要的依赖库

```text
brew install cmake protobuf rust python@3.10 git wget
```

可能中途会存在下载报错或者下载卡主的问题,需要切国内源

brew进行替换源:

```bash
git -C "$(brew --repo)" remote set-url origin https://mirrors.aliyun.com/homebrew/brew.git
git -C "$(brew --repo homebrew/core)" remote set-url origin https://mirrors.aliyun.com/homebrew/homebrew-core.git
echo 'export HOMEBREW_BOTTLE_DOMAIN=https://mirrors.aliyun.com/homebrew/homebrew-bottles' >> ~/.zshrc
source ~/.zshrc
brew update
```

最后再次尝试下载就可以了

[在Mac上部署Stable Diffusion（超详细，AI 绘画入门保姆级教程）](https://blog.fanjunyang.zone/archives/ai-sd-mac)

克隆仓库:

```bash
git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui
```

启动web-ui:

```text
cd stable-diffusion-webui
./webui.sh
```

![](/img/csdn/030ca9e5eabc17ed94d722d7.png)

说明正常启动完成了

然后就是下载大模型, 需要科学上网: [https://civitai.com/](https://civitai.com/)

或者去 [https://huggingface.co/models](https://huggingface.co/models) 下载也可以

# 语言修改

支持中文ui界面:

[ai绘画工具Stable Diffusion设置中文界面(保姆级) - 知乎](https://zhuanlan.zhihu.com/p/624396825)
