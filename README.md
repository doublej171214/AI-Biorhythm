# AI 生物节律

> 一款通过**生物节律知识 + 八字命理分析**帮助个体建立对自我的认知，并辅以 **AI 大模型决策支持**的健康生活类 Agent 小程序。

汇报人：易俊杰、张钦　·　产品设计与商业验证

---

## 📖 产品简介

**AI 生物节律**是一款面向 **C 端用户**的健康生活类 Agent 产品。它以经典的「生物节律（Biorhythm）」理论为支点，结合中国传统命理（生辰八字、六爻），辅以 DeepSeek 大模型，为用户量身打造自我认知与日常决策的助手。

- **面向群体**：当下焦虑、迷茫的 Z 世代青年，都市白领等。
- **产品核心**：
  - 基于**生物节律理论**，为用户了解自我提供支点；
  - 提供 **AI 决策支持**，帮助用户将内心 **51:49 的纠结**转化为明确的选择。

> 📌 以上产品定位与功能描述源自项目内的产品介绍文档 [`AI生物节律.pptx`](AI生物节律.pptx)。

---

## 🖼️ 产品预览

<p align="center">
  <img src="docs/preview-1.png" width="280" alt="生物节律可视化界面" />
  &nbsp;&nbsp;
  <img src="docs/preview-2.png" width="360" alt="功能模块界面" />
</p>
<p align="center">
  <img src="docs/preview-3.png" width="120" alt="应用图标" />
</p>

---

## 📱 扫码体验

微信扫一扫下方二维码，即可体验「AI 生物节律」小程序：

<p align="center">
  <img src="images/QR_code.jpg" width="220" alt="扫码使用「AI 生物节律」小程序" />
</p>
<p align="center"><sub>扫码使用「AI 生物节律」小程序</sub></p>

---

## ✨ 核心功能

小程序目前实现了「数据可视 → 智能决策 → 面板对比 → 命理分析」的完整闭环，主要包含以下模块：

| 模块 | 说明 | 对应页面 |
| --- | --- | --- |
| 📊 **生物节律图** | 根据出生日期实时绘制六条节律曲线（体能 / 情绪 / 智力 / 精神 / 美感 / 综合），支持显示切换、趋势箭头、周期解读与一键生成分享卡片 | [pages/index2/](pages/index2/) |
| 🧠 **AI 评估模块** | 输入当日待办事项，「玄学大师」结合你的生辰八字与今日生物节律，逐条给出 **八字解读 / 今日节律 / 宜忌建议 / 大师点评** | [pages/index3/](pages/index3/) |
| 🎛️ **节律面板** | 多人生物节律雷达图对比，管理多份生辰档案，帮助你更好地合作与竞争 | [pages/index6/](pages/index6/) |
| 🏮 **命盘分析** | 八字四柱排盘、人生 K 线、本周运势、六爻铜钱占卜，AI 解读 | [pages/index7/](pages/index7/) |
| 🧑 **生日录入 / 数据档案** | 录入姓名、出生日期、出生时辰（十二时辰）、出生地等，作为节律与命理计算的基础 | [pages/index4/](pages/index4/) |
| 🧭 **功能导航枢纽** | 首页卡片式入口，快速进入各功能模块 | [pages/index5/](pages/index5/) |

---

## 🗂️ 项目结构

```
AI-swjl/
├── app.js / app.json / app.wxss        # 小程序入口与全局配置
├── pages/
│   ├── intro/        # 首次启动引导页（数据可视 / 智能决策 / 面板对比）
│   ├── index1/       # 启动欢迎页（Lottie 动画、隐私政策）
│   ├── index2/       # 生物节律图（核心）
│   ├── index3/       # AI 评估模块（玄学大师·每日批语）
│   ├── index4/       # 生日录入
│   ├── index5/       # 功能导航枢纽
│   ├── index6/       # 节律面板（多人雷达对比）
│   ├── index7/       # 命盘分析（八字 / 人生K线 / 本周运势 / 六爻）
│   └── logs/         # 日志
├── utils/
│   ├── BioRhythmCalculator.js   # 生物节律计算
│   ├── BaziCalculator.js        # 八字四柱排盘
│   ├── LifeKlineCalculator.js   # 人生 K 线计算
│   ├── LiuyaoCalculator.js      # 六爻起卦
│   ├── drawMbtiAvatar.js        # 头像绘制
│   └── animation.js             # Lottie 动画数据
├── components/src/    # UCharts 图表组件
└── images/            # 素材与分享卡片二维码
```

---

## 🛠️ 技术栈

- **微信小程序**原生框架（`componentFramework: glass-easel`）
- **UCharts / u-charts**：曲线图、雷达图渲染
- **ECharts for WeChat**（echarts-for-weixin）：图表能力
- **lottie-miniprogram**：启动与交互动画
- **DeepSeek API**（`deepseek-chat`，SSE 流式输出）：驱动 AI 评估、本周运势与六爻解读
- 主色：微信绿 `#07C160`

---

## 🔒 数据与隐私

- 个人信息（姓名、生日、出生时辰、出生地）与生成的节律数据**采用本地存储**（`wx.setStorageSync`），详见 [pages/index1/index1.js](pages/index1/index1.js) 中的《隐私政策》。
- 在使用 **AI 评估 / 命盘分析**功能时，相关生辰与节律数据会发送至 DeepSeek 接口用于生成结果，请知悉。

---

## 📄 文档与素材

- 产品设计与功能介绍：[`AI生物节律.pptx`](AI生物节律.pptx)（含产品定位、页面设计与功能模块截图）。

---

## 🙏 免责声明

本产品的生物节律、八字、六爻等内容属于传统文化娱乐与自我管理参考，**仅供娱乐与生活启发，不构成任何医疗、投资或重大决策依据**。请理性看待，科学决策。

---

> 设计体现：让「生物节律」一目了然，选择合适的时机做合适的事，让生活更有规律、工作更有效率。
