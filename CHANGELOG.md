# AI 生物节律小程序 · 版本变更日志

## [Unreleased] - 2025-06-29

### 新增功能

#### 命盘分析模块（index7）
- **八字四柱排盘**：输入生日后自动计算年月日时四柱、天干地支、五行分布，标注日主、生肖、五行缺项
- **人生K线图**：以年为粒度的烛火图展示运势，红色（收盘>开盘）为进，绿色为守，叠加3年均线，显示当前年龄前5年至未来10年共16根蜡烛
  - 开盘=那年生日当天运势起点，收盘=那年走到头的落点，烛身=当年极值区间
  - 红色浮标「今年」+虚线指引线，精准对准当前年龄蜡烛，配合★标签与玄学大师解说
  - 触摸蜡烛可查看具体 OHLC 数值（uCharts tooltip）
- **本周运势（DeepSeek）**：玄学大师口吻批语，按自然周（周一至周日）缓存，跨周自动失效
  - 四段小标题：本周总览、事业财运、感情人际、健康提醒，末尾带「大师锦囊」
  - 支持流式输出 + 分段彩色卡片渲染（绿色/蓝/橙/紫/红轮流）
  - 本地缓存，避免重复调用
- **六爻占卜（铜钱起卦）**：模拟三枚铜钱摇六次起卦，播放铜钱翻转动画，逐爻浮现
  - 64卦完整卦名卦辞，支持本卦、变卦、动爻判断
  - 起卦后调用 DeepSeek 解读（卦象解读、吉凶走向、行动建议、大师断语）
  - 占卜结果持久化存储，退出小程序再返回仍可见
- **样式统一**：#07C160 主题色，卡片式布局，圆角阴影，响应式字体

#### AI 待办建议模块（index3）
- **DeepSeek API 集成**：取代 Coze，直接调用 DeepSeek Chat 模型（`deepseek-chat`）
  - 用户输入姓名、生日、今日待办后，AI 结合八字、五行、生物节律给出个性化建议
  - 支持 SSE 流式输出，逐字显示
  - 结果可复制、分享
- **玄学大师口吻**：接地气的江湖风格，温暖有指引性，避免堆砌术语

### 改动

#### 模块入口调整（index5）
- 「修正」卡片改为「命盘」：标题、图标（🔮 emoji）、描述更新为「八字·K线·六爻 一窥玄机」，跳转 index7 命盘分析
- 样式优化：新增 `.module-emoji`，确保 emoji 与位图图标视觉对齐

#### UI/UX 优化
- K 线浮标：红色「今年」气泡 + 虚线指引，基于 uCharts 几何（padding、Y轴宽、itemCount 槽距）精准定位
- 分段卡片：AI 输出按「小标题：正文」自动解析，左侧色条 + 彩色圆点 + 标题，提升阅读体验
- 输入框放大：六爻占卜输入从单行 input 改为多行 textarea（min-height 132rpx），解决错位
- 持久化：周运势按自然周缓存，六爻占卜结果保存最近一卦

### 技术细节

#### 新增工具类（utils）
- **BaziCalculator.js**：八字排盘核心逻辑（六十甲子、立春年界、五虎遁、五鼠遁、日柱基准 2000-01-01 庚辰）
- **LifeKlineCalculator.js**：人生 K 线计算（生物节律正弦波加权叠加，OHLC 包络，支持 pastYears/futureYears）
- **LiuyaoCalculator.js**：六爻铜钱起卦（三枚铜钱、老阴/少阳/少阴/老阳、64 卦表、本卦变卦动爻判断）

#### DeepSeek 集成
- API 配置：`https://api.deepseek.com/chat/completions`，OpenAI 兼容接口
- 流式处理：`enableChunked: true`，`responseType: 'arraybuffer'`，`onChunkReceived` 累积字节流，UTF-8 解码避免中文截断
- 系统提示词：玄学大师人设，结构化小标题输出

#### uCharts 使用
- 烛火图（candle）：OHLC 数据格式，支持 upFill/downFill 区分涨跌
- MA 均线：`extra.candle.average.day: [3]` 自动计算 3 年均值
- 触摸交互：`showToolTip(e)` 显示蜡烛详情
- 几何计算：浮标基于 chart area 宽度与槽位数量计算中心 x 坐标

#### 数据持久化
- `wx.setStorageSync` / `wx.getStorageSync`
- 周运势缓存键：`weekly_${name}_${birthDate}_${monday}`（自然周一，跨周失效）
- 六爻缓存键：`liuyao_${name}_${date}`（仅保留最近一卦）

### 已知问题 / 待办
- **DeepSeek API Key 前端硬编码**：`sk-****（源码中已替换为占位符 YOUR_DEEPSEEK_API_KEY）`，存在抓包风险，生产环境需移至后端代理
- **域名白名单**：真机请求需在微信公众平台配置 `https://api.deepseek.com` 为合法域名
- **横屏适配**：K 线图在横屏设备上可能需重新计算间距

---

## [1.0.0] - 2025-03-06

### 初始版本
- 生日录入与数据存储
- 生物节律曲线展示（体能 23 天 / 情绪 28 天 / 智力 33 天周期）
- 节律面板记录
- AI 评估与决策辅助（Coze 接入）

---

## 项目结构

```
pages/
  index1/    — 生日录入（姓名、公历生日、时辰、地点）
  intro/     — 引导页
  index2/    — 生物节律曲线（正弦波可视化）
  index3/    — AI 待办建议（DeepSeek 驱动，八字 + 节律解读）
  index4/    — （预留）
  index5/    — 功能模块入口（节律、面板、评估、命盘）
  index6/    — 节律面板列表
  index7/    — 命盘分析（八字、K 线、本周运势、六爻占卜）
  logs/      — 日志页

utils/
  BaziCalculator.js         — 八字排盘
  LifeKlineCalculator.js    — 人生 K 线（OHLC + MA）
  LiuyaoCalculator.js       — 六爻起卦 + 64 卦表
  BioRhythmCalculator.js    — 生物节律正弦波
  util.js                   — 工具函数

components/
  src/u-charts.js           — 秋云 uCharts 库（烛火图）
```

---

## 技术栈
- 微信小程序原生开发
- Node.js（工具函数，ES Module 导出）
- uCharts（图表库，烛火图）
- DeepSeek Chat（AI 推理与解读）
- Lottie（动画，`lottie-miniprogram`）

---

## 开发说明
- 本项目无后端，数据存储于本地 `wx.storage`
- 八字/六爻算法基于第一性原理实现，无第三方算命 SDK 依赖
- K 线「运势」为玄学娱乐向，非科学预测，请勿过度解读
