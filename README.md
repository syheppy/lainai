# 方糖小馆 · 奶油恋爱手账 (Creamy Romance)

> 一款温柔治愈系、奶油手账风的双人日常记录与甜蜜互动移动端 Web 应用（**纯前端 UI 交互预览版**）。

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88CE02?logo=greensock&logoColor=white)

> **说明**：本仓库为用于展示与交互体验的**纯前端预览版**，内置虚拟演示数据，所有操作改动均保存在本地浏览器缓存（`localStorage` / `IndexedDB`）中，刷新不丢失。

---

## ✨ 在线体验

- **在线预览地址**：https://syheppy.github.io/lainai/
- 建议在手机端打开，或在桌面浏览器按 `F12` 切换为移动端视口（如 `390 × 844`）以获得最接近原生 App 的手账质感与手势动画体验。

---

## 🎨 核心功能一览

### 1. 首页手账看板（Home）
- **纪念日主卡片**：展示相恋天数、重要节点倒计时与自定义海报封面预览。
- **双人心情贴纸与快捷拍一拍**：支持自定义当下状态、选择可爱心情贴纸，以及一键温馨提醒互动。
- **甜蜜百宝箱**：集成 **恋爱糖果罐**（封存并抽取情话纸条）、**心愿盲盒扭蛋机**、**双人默契问答**、**火漆印章情书**、**纪念日历** 与 **共同计划清单**。

### 2. 拍立得时光相册（Album）
- **月份手账时间轴**：按月份自动归档拍立得卡片，支持封面置顶、分类筛选与相纸比例切换。
- **丰富相纸与胶片质感**：内置多种拍立得边框样式（经典奶油、和纸胶带、樱花、火漆印章、杂志封面等）与胶片滤镜预设。
- **原生级共享卡片转场**：点击拍立得卡片平滑放大展开至详情页，支持左右翻页、背面手写便利贴与拖拽手势自然回弹归位。

### 3. 心意点单礼券（Order）
- **手绘奶油风礼券墙**：内置夸夸卡、亲亲卡、抱抱卡、撒娇券、委屈抱抱桶等十余款原创矢量插画礼券。
- **方糖兑换与点单清单**：支持加入购物车、备注心意并模拟下单兑换流程。
- **自定义卡券工坊**：可自由定制礼券名称、配色主题、边缘贴纸印章与专属承诺条款。

### 4. 三人同频聊天室 & 记忆星图（Chat & StarMap）
- **沉浸式聊天室预览**：双人 + 陪伴角色「小鱼」的三人同频对话界面，支持消息发送、引用回复、快捷拍一拍与本地持久化预览。
- **可交互记忆星图**：基于 Canvas 绘制的动态星空回忆图谱，支持缩放拖拽、点击查看星辰记忆、置顶恒星、随机漫游与手动点亮新星辰。
- **小鱼成长日记**：自动汇总日常碎片的温暖日记视图。

### 5. 萌宠小窝（Pet）
- **6 阶形态进化成长**：从破壳蛋到满级形态的完整图鉴与成长手记。
- **趣味日常互动**：支持摸头 / 戳脸 / 挠肚部位触碰反馈、甜点投喂、每日照料与合养任务。
- **自由装扮与小窝主题**：可切换多种萌宠品种、头饰配饰与窗台 / 帐篷 / 星光草坪背景主题。

---

## ⚡ 交互与性能设计亮点

- **120Hz 原生感共享转场动画**：基于 GSAP 打造的卡片共享元素转场与二级页侧滑返回，关闭动画触发瞬间释放底层点击穿透，连续快速点击零卡顿、不吞操作。
- **全站零 `backdrop-filter` 重绘优化**：用多段奶油渐变与精致内高光描边替代昂贵的高斯背景模糊回读，在 2K 高分高刷屏上依然稳定满帧。
- **纯合成器动效管线**：折叠面板、萌宠触碰弹性反馈、经验进度条与底部液态导航指示器均采用 `transform` / `opacity` GPU 合成动画，避免逐帧触发重排。
- **非激活主栏零布局开销**：主栏切换时隐藏非当前页 DOM 树并同步保持各页滚动位置，兼顾瞬切体验与低内存占用。

---

## 🛠️ 技术栈

| 类别 | 技术选型 |
| --- | --- |
| 前端框架 | React 19 + TypeScript |
| 构建工具 | Vite 8 |
| 样式方案 | Tailwind CSS v4 |
| 动画引擎 | GSAP 3 + Motion (Framer Motion) |
| 图标与图形 | Lucide React + 原创内联矢量 SVG 插画 |
| 本地存储 | `localStorage` + `IndexedDB` |

---

## 📁 目录结构

```text
.
├── .github/workflows/
│   └── deploy-pages.yml      # GitHub Pages 自动构建部署工作流
├── public/                   # 静态图标与公共资源
├── src/
│   ├── components/           # 主界面视图、弹窗、手绘矢量插画与动效容器
│   │   └── secondary/        # 二级详情页（拍立得、礼券、情书、盲盒、记忆星图等）
│   ├── data/
│   │   └── creamySeed.ts     # 纯前端演示初始数据与示例拍立得
│   ├── types/
│   │   └── creamy.ts         # 全局 TypeScript 数据类型定义
│   ├── utils/                # 核心业务逻辑、本地存储、动效参数与节日主题
│   ├── App.tsx               # 应用主框架与导航路由编排
│   ├── index.css             # 奶油手账设计系统与主题样式
│   └── main.tsx              # 应用入口
├── index.html
├── package.json
└── vite.config.ts
```

---

## 🚀 本地运行

```bash
# 1. 克隆仓库
git clone https://github.com/syheppy/lainai.git
cd lainai

# 2. 安装依赖
npm install

# 3. 启动本地开发预览
npm run dev
```

启动后在浏览器访问 `http://localhost:3000` 即可体验。

```bash
# 构建生产静态包
npm run build

# 本地预览构建产物
npm run preview
```

---

## 🌐 GitHub Pages 部署说明

仓库已内置自动化部署配置 `.github/workflows/deploy-pages.yml`：
1. 进入 GitHub 仓库的 **Settings → Pages**。
2. 在 **Build and deployment → Source** 中选择 **GitHub Actions**。
3. 每次推送到 `main` 分支后，Actions 会自动构建并发布至 `https://syheppy.github.io/lainai/`。
