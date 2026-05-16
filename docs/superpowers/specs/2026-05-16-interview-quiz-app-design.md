# 面试题背诵网站 — 设计文档

## 概述

一个纯前端面试题背诵网站，面向编程方向（Java、前端、Python 等），帮助用户通过间隔重复算法高效记忆面试题。

- **目标用户**：个人使用
- **平台**：浏览器
- **数据存储**：localStorage（持久化，关浏览器不丢）
- **核心机制**：SM-2 间隔重复算法

---

## 页面结构（6 个页面）

| 页面 | 路由 | 功能摘要 |
|------|------|----------|
| 首页 | `/` | 仪表盘：今日待复习数、连续打卡天数、进度环、快捷入口（错题/收藏），一键开始刷题 |
| 题库 | `/questions` | 题目列表，支持「全部 / 错题 / 收藏」三栏切换、搜索、按分类筛选、删除、编辑 |
| 刷题 | `/review` | 核心答题页，智能抽题、展示题目、选择/输入答案、看解析、记录对错 |
| 统计 | `/stats` | 正确率趋势图、各分类掌握度、总刷题数、总时长 |
| 添加 | `/add/:id?` | 新增/编辑题目表单（含分类选择），带路由参数时进入编辑模式 |
| 设置 | `/settings` | 分类管理、导出/导入 JSON、每日目标配置、浏览器提醒开关 |

---

## 数据模型

### 题目（Question）

```ts
{
  id: string            // 唯一 ID（UUID）
  category: string      // 分类：Java / Spring / SpringCloud / Vue / React / JavaScript / Python / AI / 网络与OS / 数据结构 / 自定义
  type: 'choice' | 'fill' | 'judge'
                        // choice=选择题, fill=填空题, judge=判断题
  question: string      // 题目文本
  options: string[]     // 选择题选项（其他类型为空数组）
  answer: string        // 正确答案
  explanation: string   // 解析/知识点
  tags: string[]        // 标签：易错、经典等
  isFavorite: boolean   // 是否收藏
  isWrong: boolean      // 是否在错题本中（答错过至少一次即为 true）
  createdAt: number     // 创建时间戳
}
```

### 复习记录（ReviewLog）

```ts
{
  questionId: string    // 关联题目 ID
  reviewedAt: number    // 最近一次复习时间戳
  nextReviewAt: number  // 下次复习时间戳
  interval: number      // 当前间隔（天）
  easeFactor: number    // 难度因子（SM-2 算法核心参数，默认 2.5）
  repetitionCount: number // 连续正确次数
  totalCorrect: number  // 累计正确次数
  totalWrong: number    // 累计错误次数
  lastResult: 'pass' | 'fail'
}
```

### 每日记录（DailyRecord）

```ts
{
  date: string          // 日期 YYYY-MM-DD
  reviewedCount: number // 当日刷题数
  correctCount: number  // 当日正确数
  duration: number      // 当日刷题时长（秒）
}
```

### 设置（Settings）

```ts
{
  dailyGoal: number        // 每日目标刷题数，默认 20
  reminderEnabled: boolean // 是否开启浏览器提醒
  reminderTime: string     // 提醒时间 HH:mm，默认 09:00
  categories: string[]     // 自定义分类列表
}
```

### localStorage 存储结构

| Key | Value |
|-----|-------|
| `questions` | Question[] |
| `reviewLogs` | ReviewLog[] |
| `dailyRecords` | DailyRecord[] |
| `settings` | Settings |

---

## SM-2 间隔重复算法

采用经典的 SM-2 算法（Anki 同款）：

```
答题后更新 ReviewLog：

if 正确:
    if repetitionCount == 0: interval = 1 天
    if repetitionCount == 1: interval = 3 天
    else:                     interval = interval × easeFactor
    repetitionCount += 1
else:
    repetitionCount = 0
    interval = 1 天  （明天就重新出现）
    easeFactor -= 0.2

easeFactor 范围限制：1.3 ~ 3.0

nextReviewAt = now + interval 天
```

**刷题时抽题优先级**：`nextReviewAt <= 今天` 的题目按时间倒序排列（越早该复习的越先出）。如果没有待复习的，抽新题。

---

## 组件树

```
App.vue
├── AppHeader.vue          顶部导航 + Logo
├── router-view
│   ├── HomePage.vue       首页仪表盘
│   │   ├── ProgressRing.vue     进度环（今日完成/目标）
│   │   ├── StreakBadge.vue      连续打卡天数
│   │   └── QuickEntry.vue       错题本/收藏夹快捷入口
│   │
│   ├── QuestionList.vue   题库页
│   │   ├── TabSwitch.vue        全部/错题/收藏 三栏切换
│   │   ├── SearchBar.vue        搜索框
│   │   ├── CategoryFilter.vue   分类筛选下拉
│   │   ├── QuestionCard.vue     题目卡片（列表项）
│   │   └── ConfirmDialog.vue    删除确认弹窗
│   │
│   ├── ReviewPage.vue     刷题页
│   │   ├── QuestionDisplay.vue  题目展示区
│   │   ├── AnswerInput.vue      答题输入区
│   │   ├── ResultFeedback.vue   结果反馈（对/错 + 解析）
│   │   └── SessionSummary.vue   刷题小结
│   │
│   ├── StatsPage.vue      统计页
│   │   ├── TrendChart.vue        正确率趋势图
│   │   └── CategoryMastery.vue   各分类掌握度
│   │
│   ├── QuestionForm.vue   添加/编辑页
│   │   ├── CategorySelect.vue    分类选择器
│   │   └── TagInput.vue          标签输入
│   │
│   └── SettingsPage.vue   设置页
│       ├── CategoryManager.vue   分类管理
│       ├── ImportExport.vue      导入/导出
│       └── ReminderConfig.vue    提醒配置
│
└── AppNotification.vue    浏览器通知管理（全局）
```

---

## 技术栈

| 层 | 技术 | 说明 |
|----|------|------|
| 框架 | Vue 3 + Composition API | 组件化开发 |
| 构建工具 | Vite | 开发热更新，打包快 |
| 样式 | Tailwind CSS | 原子 CSS，快速写样式 |
| 路由 | Vue Router 4 | 页面切换 |
| 图表 | Chart.js + vue-chartjs | 统计页趋势图 |
| 数据 | localStorage | 持久化存储 |
| 通知 | Web Notification API | 浏览器系统通知 |
| 部署 | GitHub Pages | 免费托管 |
| 主题 | 支持浅色/暗色模式切换 | Tailwind dark mode |

---

## 交互状态覆盖（每个可交互组件）

每个用户操作都覆盖以下状态：
- **加载中**：数据读取/页面切换时的过渡态
- **空状态**：无数据时的引导提示（如"还没有题目，去添加第一题吧"）
- **错误状态**：数据损坏、导入格式错误等异常提示
- **成功状态**：操作完成后的反馈（toast 提示）
- **确认态**：删除等危险操作的二次确认

---

## 已确认

| 项目 | 决定 |
|------|------|
| 预置题库 | 一期 80~100 道，分类：Java基础(15) / Spring(15) / SpringCloud(10) / JavaScript/TS(15) / Vue/React(15) / Python(10) / AI应用开发(10) / 网络与OS(5) / 数据结构(5) |
| 部署平台 | GitHub Pages |
| 暗色模式 | 支持，Tailwind dark mode 实现 |
