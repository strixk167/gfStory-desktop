！！！本项目是 gudzpoz/gfStory 的非官方 Windows 桌面适配版！！
# 少女前线剧情模拟器 · 电脑离线本地版
# 也就是视觉小说版本啦！！

双击“少女前线剧情模拟器.exe”启动
=请保留本目录及 resources 文件夹的完整结构，整个文件夹可以移动到其他位置=

功能：
- “菜单”选择剧情；启动后会自动恢复上次阅读的剧情、对话和分支选择。
- 鼠标点击剧情画面，或使用空格、回车推进；上方可以打开原有的文本、回放和自动播放功能。
- 拖动窗口边缘可以调整大小。窗口菜单提供全屏，顶部“剧情”菜单可以打开原有剧情编辑器。
- 程序、剧情、搜索索引、图片和音频保存在本目录，日常播放不需要联网。外部网页链接需要网络并使用系统浏览器打开。
- 阅读进度和窗口设置保存在当前 Windows 用户的应用数据中；移动程序文件夹不会删除这些数据。
- 支持置顶！摸鱼神器jpg

本仓库 fork 自 [gudzpoz/gfStory](https://github.com/gudzpoz/gfStory)。剧情模拟器、编辑器和原项目由原作者及贡献者开发

## 桌面版说明

资源准备方法请参照下方原项目的开发说明。本仓库不包含游戏剧情、立绘、背景和音频资源；这些资源的获取和再分发须遵守其权利人的许可。自行准备后将故事、图片、音频分别放入 public/stories、public/images、public/audio，并生成 src/assets 下的索引 JSON。全文搜索还需要运行原项目的 build-index。缺失资源会影响对应功能。

Windows 开发环境中，完成上述资源准备并安装依赖后，可用以下命令构建网页并启动桌面窗口：

```powershell
$env:BUILD_TARGET='viewer'; pnpm exec vite build
Copy-Item viewer/viewer.html public/viewer.html
Remove-Item Env:BUILD_TARGET
$env:DESKTOP_BUILD='1'; pnpm exec vite build
Remove-Item Env:DESKTOP_BUILD
pnpm exec electron .
```

桌面窗口使用本地服务（127.0.0.1:43261），阅读进度保存在本机应用数据中。播放器通过重放已阅读路径恢复场景与分支；未覆盖全部剧情的恢复测试。窗口右上角图钉可切换置顶。原项目未归档内容及缺失资源不会因桌面适配自动补全。

---

以下为原项目说明：

# gfStory

这是一款少女前线（一）的剧情模拟器……总之预先关服撒花~

```
但就像我之前说的，生活的90%都取决于你如何对待！
但是光明的一面是什么呢？我确实不知道啦，也许你只要保持专注，它会突然落到你的身上？
祝你好运，朱莉安，还有Jo。

……也祝这个世界好运。
```

## 开发说明

我现在希望有人 fork 也希望有人有 PR！（因为我是半退坑状态所以没什么动力更新。）
总之这是给维护者的笔记。

这个项目大概分为两部分，一部分是各种网页界面，另一部分是自动解包。
开发的时候需要把各种资源解包了网页界面才能运行得了。

### 解包方法

`unpack/` 目录下方的是解包脚本，依赖 [gf-resource-downloader](https://github.com/gf-data-tools/gf-resource-downloader)
来下载资源。
具体命令可以看 [`build.yml`](./.github/workflows/build.yml) 里面的。基本步骤是：

- 用 `uv` 和 `pip` 把脚本和 `gf-resource-downloader` 的 Python 依赖弄好，
  另外把 `ffmpeg`（用于音频编码）, `pngquant`（压缩图像）, `vgmstream-cli`（解包音频）这几个程序安装好。

- 运行 `gf-resource-downloader` 下载资源（大更新的话说不定要把 `output` 给先清空一下）。

- 更新 `gf-data-ch` 目录，到目录里去 `git pull` 一下，因为剧情资源的索引是直接从这边读取的。

- 运行 `gfunpack` 解包资源并生成对应的索引 JSON 文件（详见 [`build.yml`](./.github/workflows/build.yml)）。

- 把 JSON 文件拷贝到 `src/assets/` 目录下，把 `audio/` 和 `images/` 资源拷贝/移动/软链接到 `public/` 目录下。

### 开发命令

上面资源的工作做好后，如果没有 `pnpm install` 的先安装 node 的依赖，然后直接 `pnpm dev` 即可。

`pnpm dev` 命令会自动把 `viewer.html` 的入口打包成单个 HTML 文件，以便用于整体打包剧情。

### 网页构架

框架用的是 Vue，目前有三个入口点：

- `index.html`: 编辑器入口
- `simulator.html`: 剧情模拟器入口
- `viewer.html`: 剧情阅读器入口（打包用）

剧情编辑器想要提供导出成能网页直接查看的游戏成品，这里用到了打包好的 `viewer.html`（打包成了一个网页文件），
`index.html` 导出的时候做的就是把编译好的剧情直接放到 `viewer.html` 里面去。

## 剧情归档

目前还有很多战斗中剧情、点位剧情没有归档，这里把目前找到的先记录下来：

- 主线：目前手动归档了 EP 0 ~ 13 的剧情。之后的包括双联乱数以及后面的都还没有处理，有一大堆。
  - 第十一战役：11-10-4-point9292.txt
- 小型活动：
  - 沙罗蚀相
  - 迷笼猜想
  - 思域迷航（全是乱的）
- 联动
  - 荣耀日
  - 梦间剧
  - 暗金潮
  - 小邪神前线

但是感觉之后也没什么动力来修 bug 和归档零碎剧情了，就这样吧。
