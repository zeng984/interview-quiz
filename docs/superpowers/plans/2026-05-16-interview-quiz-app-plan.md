# 面试题背诵网站 — 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 Vue 3 纯前端面试题背诵网站，支持间隔重复刷题、错题本、收藏夹、统计、暗色模式等功能。

**Architecture:** Vue 3 + Vite SPA，Vue Router 管理 6 个页面路由，localStorage 持久化四类数据（questions / reviewLogs / dailyRecords / settings），composables 封装数据操作与 SM-2 算法逻辑，Tailwind CSS dark mode 实现主题切换。

**Tech Stack:** Vue 3 (Composition API) + Vite + Vue Router 4 + Tailwind CSS v3 + Chart.js + vue-chartjs

---

## 文件结构

```
interview-quiz/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.js
│   ├── App.vue
│   ├── router/index.js
│   ├── composables/
│   │   ├── useStorage.js        # localStorage 读写封装
│   │   ├── useSM2.js            # SM-2 间隔重复算法
│   │   ├── useReview.js         # 刷题调度逻辑
│   │   ├── useStats.js          # 统计数据计算
│   │   └── useTheme.js          # 暗色模式切换
│   ├── data/
│   │   └── presetQuestions.js   # 预置题库（~90 道）
│   ├── components/
│   │   ├── AppHeader.vue        # 顶部导航
│   │   ├── AppNotification.vue  # 浏览器通知管理
│   │   ├── ConfirmDialog.vue    # 确认弹窗
│   │   ├── Toast.vue            # 操作提示
│   │   └── EmptyState.vue       # 空状态引导
│   └── pages/
│       ├── HomePage.vue         # 首页仪表盘
│       ├── QuestionList.vue     # 题库页
│       ├── ReviewPage.vue       # 刷题页
│       ├── StatsPage.vue        # 统计页
│       ├── QuestionForm.vue     # 添加/编辑页
│       └── SettingsPage.vue     # 设置页
```

---

### Task 1: 项目脚手架

**Files:**
- Create: `package.json`, `index.html`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `src/main.js`, `src/assets/main.css`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "interview-quiz",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.3.0",
    "chart.js": "^4.4.0",
    "vue-chartjs": "^5.3.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "vite": "^5.4.0"
  }
}
```

- [ ] **Step 2: 创建 index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>面试题背诵</title>
  <link rel="icon" href="/favicon.ico" />
</head>
<body class="bg-gray-50 dark:bg-gray-900 transition-colors">
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 3: 创建 vite.config.js**

```js
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/interview-quiz/'
})
```

- [ ] **Step 4: 创建 tailwind.config.js**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  darkMode: 'class',
  theme: {
    extend: {}
  },
  plugins: []
}
```

- [ ] **Step 5: 创建 postcss.config.js**

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
}
```

- [ ] **Step 6: 创建 src/assets/main.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 7: 创建 src/main.js**

```js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'

const app = createApp(App)
app.use(router)
app.mount('#app')
```

- [ ] **Step 8: 安装依赖并验证**

```bash
cd "F:/面试工具" && npm install
```

Expected: 无报错，node_modules 生成成功。

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vue 3 + Vite + Tailwind project"
```

---

### Task 2: 路由配置 + App 骨架

**Files:**
- Create: `src/router/index.js`, `src/App.vue`

- [ ] **Step 1: 创建路由配置 src/router/index.js**

```js
import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('../pages/HomePage.vue') },
  { path: '/questions', name: 'questions', component: () => import('../pages/QuestionList.vue') },
  { path: '/review', name: 'review', component: () => import('../pages/ReviewPage.vue') },
  { path: '/stats', name: 'stats', component: () => import('../pages/StatsPage.vue') },
  { path: '/add', name: 'add', component: () => import('../pages/QuestionForm.vue') },
  { path: '/add/:id', name: 'edit', component: () => import('../pages/QuestionForm.vue') },
  { path: '/settings', name: 'settings', component: () => import('../pages/SettingsPage.vue') }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
```

> 使用 Hash History 以兼容 GitHub Pages（GitHub Pages 不支持 HTML5 History 模式的 fallback）。

- [ ] **Step 2: 创建 App.vue**

```html
<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <AppHeader />
    <main class="max-w-3xl mx-auto px-4 py-6">
      <router-view />
    </main>
    <AppNotification />
    <Toast />
  </div>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue'
import AppNotification from './components/AppNotification.vue'
import Toast from './components/Toast.vue'
</script>
```

- [ ] **Step 3: 创建空的页面占位文件（6 个页面 + 5 个组件）**

每个页面写最小占位，确保路由不报错：

```html
<!-- src/pages/HomePage.vue -->
<template><div>首页</div></template>

<!-- src/pages/QuestionList.vue -->
<template><div>题库</div></template>

<!-- src/pages/ReviewPage.vue -->
<template><div>刷题</div></template>

<!-- src/pages/StatsPage.vue -->
<template><div>统计</div></template>

<!-- src/pages/QuestionForm.vue -->
<template><div>添加题目</div></template>

<!-- src/pages/SettingsPage.vue -->
<template><div>设置</div></template>
```

```html
<!-- src/components/AppHeader.vue -->
<template><nav class="h-14 border-b">Header</nav></template>

<!-- src/components/AppNotification.vue -->
<template><div></div></template>

<!-- src/components/ConfirmDialog.vue -->
<template><div></div></template>

<!-- src/components/Toast.vue -->
<template><div></div></template>

<!-- src/components/EmptyState.vue -->
<template><div></div></template>
```

- [ ] **Step 4: 验证 dev server 可启动，路由正常**

```bash
npm run dev
```

Expected: 浏览器可访问，点击不同 hash 路由能切换页面占位内容。

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add router and page/component placeholders"
```

---

### Task 3: 数据层 — useStorage composable

**Files:**
- Create: `src/composables/useStorage.js`

- [ ] **Step 1: 创建 useStorage.js**

```js
import { ref, watch } from 'vue'

const STORAGE_KEY = 'interview-quiz'

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getDefaultData() {
  return {
    questions: [],
    reviewLogs: [],
    dailyRecords: [],
    settings: {
      dailyGoal: 20,
      reminderEnabled: false,
      reminderTime: '09:00',
      categories: ['Java', 'Spring', 'SpringCloud', 'Vue', 'React', 'JavaScript', 'Python', 'AI', '网络与OS', '数据结构']
    }
  }
}

const data = ref(loadAll() || getDefaultData())

watch(data, (val) => saveAll(val), { deep: true })

export function useStorage() {
  return { data }
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: add reactive localStorage composable"
```

---

### Task 4: SM-2 间隔重复算法

**Files:**
- Create: `src/composables/useSM2.js`

- [ ] **Step 1: 创建 useSM2.js**

```js
export function useSM2() {
  function createLog(questionId) {
    return {
      questionId,
      reviewedAt: 0,
      nextReviewAt: 0,
      interval: 0,
      easeFactor: 2.5,
      repetitionCount: 0,
      totalCorrect: 0,
      totalWrong: 0,
      lastResult: null
    }
  }

  function update(log, isCorrect) {
    const now = Date.now()
    log.reviewedAt = now

    if (isCorrect) {
      log.totalCorrect++
      if (log.repetitionCount === 0) {
        log.interval = 1
      } else if (log.repetitionCount === 1) {
        log.interval = 3
      } else {
        log.interval = Math.round(log.interval * log.easeFactor)
      }
      log.repetitionCount++
    } else {
      log.totalWrong++
      log.repetitionCount = 0
      log.interval = 1
      log.easeFactor = Math.max(1.3, log.easeFactor - 0.2)
    }

    log.easeFactor = Math.min(3.0, Math.max(1.3, log.easeFactor))
    log.lastResult = isCorrect ? 'pass' : 'fail'
    log.nextReviewAt = now + log.interval * 24 * 60 * 60 * 1000
    return log
  }

  return { createLog, update }
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement SM-2 spaced repetition algorithm"
```

---

### Task 5: 通用 UI 组件

**Files:**
- Modify: `src/components/AppHeader.vue`, `src/components/ConfirmDialog.vue`, `src/components/Toast.vue`, `src/components/EmptyState.vue`

- [ ] **Step 1: 创建 AppHeader.vue**

```html
<template>
  <nav class="h-14 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center px-4 sticky top-0 z-10">
    <router-link to="/" class="font-bold text-lg mr-6 shrink-0">🧠 面试题</router-link>
    <div class="flex gap-1 text-sm overflow-x-auto">
      <router-link v-for="item in navItems" :key="item.to" :to="item.to"
        class="px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 whitespace-nowrap"
        active-class="bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
        {{ item.label }}
      </router-link>
    </div>
    <button @click="toggleTheme" class="ml-auto shrink-0 p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-lg"
      :title="isDark ? '切换浅色' : '切换暗色'">
      {{ isDark ? '☀️' : '🌙' }}
    </button>
  </nav>
</template>

<script setup>
import { useTheme } from '../composables/useTheme.js'
import { useRouter } from 'vue-router'

const { isDark, toggleTheme } = useTheme()
const router = useRouter()

const navItems = [
  { to: '/', label: '首页' },
  { to: '/questions', label: '题库' },
  { to: '/review', label: '刷题' },
  { to: '/stats', label: '统计' },
  { to: '/add', label: '添加' },
  { to: '/settings', label: '设置' }
]
</script>
```

- [ ] **Step 2: 主题切换需要 useTheme composable**

创建 `src/composables/useTheme.js`:

```js
import { ref, watchEffect } from 'vue'

const isDark = ref(false)

export function useTheme() {
  watchEffect(() => {
    document.documentElement.classList.toggle('dark', isDark.value)
    localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
  })

  // 初始化时读取保存的主题
  const saved = localStorage.getItem('theme')
  if (saved === 'dark') isDark.value = true
  else if (saved === 'light') isDark.value = false
  else {
    // 无保存时跟随系统
    isDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  function toggleTheme() {
    isDark.value = !isDark.value
  }

  return { isDark, toggleTheme }
}
```

- [ ] **Step 3: 创建 Toast.vue（全局提示）**

```html
<template>
  <Transition name="fade">
    <div v-if="msg" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-sm shadow-lg">
      {{ msg }}
    </div>
  </Transition>
</template>

<script setup>
import { ref } from 'vue'

const msg = ref('')
let timer = null

function show(text, duration = 2000) {
  msg.value = text
  clearTimeout(timer)
  timer = setTimeout(() => { msg.value = '' }, duration)
}

// 暴露给外部使用
defineExpose({ show })

// 挂到全局方便调用
import { getCurrentInstance } from 'vue'
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
```

Toast 需要通过 provide/inject 全局使用。在 App.vue 中 provide，各页面 inject 调用。

实际简化做法：在 useStorage 同级创建一个 event bus：

创建 `src/composables/useToast.js`:

```js
import { ref } from 'vue'

const msg = ref('')
let timer = null

export function useToast() {
  function show(text, duration = 2000) {
    msg.value = text
    clearTimeout(timer)
    timer = setTimeout(() => { msg.value = '' }, duration)
  }
  return { msg, show }
}
```

更新 Toast.vue 使用 useToast：

```html
<template>
  <Transition name="fade">
    <div v-if="msg" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-sm shadow-lg">
      {{ msg }}
    </div>
  </Transition>
</template>

<script setup>
import { useToast } from '../composables/useToast.js'
const { msg } = useToast()
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
```

- [ ] **Step 4: 创建 ConfirmDialog.vue**

```html
<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="fixed inset-0 z-40 flex items-center justify-center bg-black/40" @click.self="onCancel">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
          <p class="mb-4 text-sm">{{ message }}</p>
          <div class="flex justify-end gap-2">
            <button @click="onCancel" class="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">取消</button>
            <button @click="onConfirm" class="px-3 py-1.5 text-sm rounded-md bg-red-500 text-white hover:bg-red-600">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue'

const visible = ref(false)
const message = ref('')
const confirmText = ref('确认删除')
let resolvePromise = null

function show(msg, opts = {}) {
  message.value = msg
  confirmText.value = opts.confirmText || '确认删除'
  visible.value = true
  return new Promise((resolve) => { resolvePromise = resolve })
}

function onConfirm() {
  visible.value = false
  resolvePromise?.(true)
}

function onCancel() {
  visible.value = false
  resolvePromise?.(false)
}

defineExpose({ show })
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
```

ConfirmDialog 也需要一个全局调用方式。创建 `src/composables/useConfirm.js`:

```js
import { ref } from 'vue'

const visible = ref(false)
const message = ref('')
const confirmText = ref('确认删除')
let resolvePromise = null

export function useConfirm() {
  function show(msg, opts = {}) {
    message.value = msg
    confirmText.value = opts.confirmText || '确认删除'
    visible.value = true
    return new Promise((resolve) => { resolvePromise = resolve })
  }

  function onConfirm() {
    visible.value = false
    resolvePromise?.(true)
  }

  function onCancel() {
    visible.value = false
    resolvePromise?.(false)
  }

  return { visible, message, confirmText, show, onConfirm, onCancel }
}
```

更新 ConfirmDialog.vue：

```html
<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="fixed inset-0 z-40 flex items-center justify-center bg-black/40" @click.self="onCancel">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
          <p class="mb-4 text-sm">{{ message }}</p>
          <div class="flex justify-end gap-2">
            <button @click="onCancel" class="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">取消</button>
            <button @click="onConfirm" class="px-3 py-1.5 text-sm rounded-md bg-red-500 text-white hover:bg-red-600">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useConfirm } from '../composables/useConfirm.js'
const { visible, message, confirmText, onConfirm, onCancel } = useConfirm()
</script>
```

- [ ] **Step 5: 创建 EmptyState.vue**

```html
<template>
  <div class="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
    <span class="text-4xl mb-3">{{ icon }}</span>
    <p class="text-sm mb-4">{{ message }}</p>
    <button v-if="actionLabel" @click="$emit('action')"
      class="px-4 py-2 text-sm rounded-lg bg-blue-500 text-white hover:bg-blue-600">
      {{ actionLabel }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: '📭' },
  message: { type: String, default: '暂无数据' },
  actionLabel: { type: String, default: '' }
})
defineEmits(['action'])
</script>
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add global UI components and theme toggle"
```

---

### Task 6: 预置题库数据

**Files:**
- Create: `src/data/presetQuestions.js`

- [ ] **Step 1: 创建预置题库**

```js
export const presetQuestions = [
  // ── Java 基础 (15) ──
  { id: 'p001', category: 'Java', type: 'choice', question: 'Java 中 String 和 StringBuilder 的主要区别是？', options: ['String 不可变，StringBuilder 可变', 'String 线程安全，StringBuilder 线程不安全', 'String 性能更高', 'StringBuilder 不能拼接字符串'], answer: 'String 不可变，StringBuilder 可变', explanation: 'String 是不可变对象，每次修改都会创建新对象；StringBuilder 是可变的，适合频繁拼接的场景。StringBuffer 是线程安全版本的 StringBuilder。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p002', category: 'Java', type: 'choice', question: '以下哪个不是 Java 的基本数据类型？', options: ['int', 'boolean', 'String', 'double'], answer: 'String', explanation: 'Java 有 8 种基本数据类型：byte, short, int, long, float, double, char, boolean。String 是引用类型。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p003', category: 'Java', type: 'judge', question: 'Java 中接口可以包含 default 方法实现。', options: [], answer: '正确', explanation: 'Java 8 开始接口支持 default 方法和 static 方法，default 方法可以有默认实现。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p004', category: 'Java', type: 'choice', question: 'ArrayList 和 LinkedList 的区别？', options: ['ArrayList 基于数组，查询快；LinkedList 基于链表，增删快', 'ArrayList 基于链表，LinkedList 基于数组', '两者没有区别', 'ArrayList 线程安全，LinkedList 不是'], answer: 'ArrayList 基于数组，查询快；LinkedList 基于链表，增删快', explanation: 'ArrayList 底层是动态数组，随机访问 O(1)；LinkedList 是双向链表，头尾插入删除 O(1)。', tags: ['集合'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p005', category: 'Java', type: 'choice', question: '== 和 equals() 的区别是什么？', options: ['== 比较引用，equals 比较内容', '== 比较内容，equals 比较引用', '它们完全一样', '== 只能比较数字'], answer: '== 比较引用，equals 比较内容', explanation: '== 比较的是对象的内存地址（栈中值），equals() 默认也是比较地址，但 String、Integer 等重写了 equals 比较内容。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p006', category: 'Java', type: 'judge', question: 'HashMap 允许 null 键和 null 值。', options: [], answer: '正确', explanation: 'HashMap 允许一个 null 键和多个 null 值。Hashtable 和 ConcurrentHashMap 不允许 null。', tags: ['集合'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p007', category: 'Java', type: 'choice', question: 'JVM 内存模型中，存放对象实例的区域是？', options: ['堆 (Heap)', '栈 (Stack)', '方法区 (Method Area)', '程序计数器'], answer: '堆 (Heap)', explanation: '所有对象实例和数组都在堆上分配。栈存储局部变量表、操作数栈等。方法区存储类信息、常量、静态变量。', tags: ['JVM'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p008', category: 'Java', type: 'judge', question: 'Java 的泛型在编译后会被擦除。', options: [], answer: '正确', explanation: 'Java 泛型通过类型擦除实现，编译后泛型信息被移除，替换为原始类型（如 T → Object、T extends Number → Number）。', tags: ['泛型'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p009', category: 'Java', type: 'choice', question: '以下关于 final 关键字的说法正确的是？', options: ['final 修饰的类不能被继承', 'final 修饰的方法不能被重载', 'final 修饰的变量不能被赋值', '以上都对'], answer: 'final 修饰的类不能被继承', explanation: 'final 类不能被继承；final 方法不能被重写（但可以被重载）；final 变量只能赋值一次（引用类型引用不可变但对象内容可变）。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p010', category: 'Java', type: 'choice', question: 'synchronized 和 Lock 的区别？', options: ['synchronized 自动释放锁，Lock 需手动释放', 'synchronized 可以尝试获取锁', 'Lock 是关键字，synchronized 是接口', '没有区别'], answer: 'synchronized 自动释放锁，Lock 需手动释放', explanation: 'synchronized 是 JVM 层面的关键字，自动释放；Lock 是 java.util.concurrent 中的接口，需要 try-finally 手动释放，但支持尝试获取锁、可中断获取等高级功能。', tags: ['并发'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p011', category: 'Java', type: 'judge', question: 'Java 中一个类可以实现多个接口。', options: [], answer: '正确', explanation: 'Java 支持多实现接口，但只能单继承类。这是 Java 解决多重继承问题的方式。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p012', category: 'Java', type: 'choice', question: '下列哪种方式不能创建线程？', options: ['继承 Thread 类', '实现 Runnable 接口', '实现 Callable 接口', '继承 ThreadGroup 类'], answer: '继承 ThreadGroup 类', explanation: 'ThreadGroup 是线程组类，用于管理一组线程，不能直接用来创建线程。', tags: ['并发'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p013', category: 'Java', type: 'choice', question: '关于 Java 异常，错误的是？', options: ['RuntimeException 可以不捕获', 'finally 块中的代码一定会执行', 'catch 块可以有多个', 'Error 是必须要捕获的'], answer: 'Error 是必须要捕获的', explanation: 'Error 属于 unchecked exception，不需要强制捕获（如 OutOfMemoryError），通常也不应该捕获。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p014', category: 'Java', type: 'judge', question: 'volatile 关键字能保证原子性。', options: [], answer: '错误', explanation: 'volatile 只能保证可见性和禁止指令重排，不能保证原子性。i++ 这样的复合操作仍然需要 synchronized 或 Atomic 类。', tags: ['并发'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p015', category: 'Java', type: 'fill', question: 'Java 8 引入的函数式接口中，接收一个参数、返回一个布尔值的接口叫什么？', options: [], answer: 'Predicate', explanation: 'Predicate<T> 接收 T 类型参数，返回 boolean。常用于 filter 等场景。', tags: ['Java8'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── Spring (15) ──
  { id: 'p016', category: 'Spring', type: 'choice', question: 'Spring 中 IOC 的含义是？', options: ['控制反转', '依赖注入', '面向切面编程', '以上都不对'], answer: '控制反转', explanation: 'IOC（Inversion of Control）是将对象创建和依赖管理的控制权从程序代码转移给 Spring 容器。依赖注入（DI）是 IOC 的一种实现方式。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p017', category: 'Spring', type: 'choice', question: '@Autowired 默认按什么方式注入？', options: ['按类型 (byType)', '按名称 (byName)', '按构造器', '按 setter 方法'], answer: '按类型 (byType)', explanation: '@Autowired 默认按类型注入。当有多个同类型 Bean 时，可配合 @Qualifier 按名称指定。', tags: ['注解'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p018', category: 'Spring', type: 'judge', question: 'Spring Boot 的 starter 自动配置是通过 spring.factories 文件实现的（Spring Boot 2.x）。', options: [], answer: '正确', explanation: 'Spring Boot 2.x 通过 META-INF/spring.factories 中的 org.springframework.boot.autoconfigure.EnableAutoConfiguration 来注册自动配置类。Spring Boot 3.x 改为 META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p019', category: 'Spring', type: 'choice', question: '@Transactional 注解默认回滚的异常是？', options: ['RuntimeException 和 Error', '所有 Exception', '只回滚 SQLException', '不自动回滚'], answer: 'RuntimeException 和 Error', explanation: '@Transactional 默认只对 RuntimeException 和 Error 回滚。对于 checked exception 不自动回滚，可通过 rollbackFor 指定。', tags: ['事务'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p020', category: 'Spring', type: 'choice', question: 'Spring Bean 的默认作用域是？', options: ['singleton', 'prototype', 'request', 'session'], answer: 'singleton', explanation: 'Spring Bean 默认是单例（singleton），整个容器只有一个实例。prototype 每次获取都创建新实例。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p021', category: 'Spring', type: 'judge', question: 'Spring MVC 中 @RestController = @Controller + @ResponseBody。', options: [], answer: '正确', explanation: '@RestController 是 @Controller 和 @ResponseBody 的组合注解，类中所有方法返回值都直接写入 HTTP 响应体。', tags: ['MVC'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p022', category: 'Spring', type: 'choice', question: 'Spring AOP 的代理方式？', options: ['JDK 动态代理和 CGLIB', '只有 JDK 动态代理', '只有 CGLIB', '静态代理'], answer: 'JDK 动态代理和 CGLIB', explanation: 'Spring AOP 默认对实现了接口的类使用 JDK 动态代理，对未实现接口的类使用 CGLIB。Spring Boot 2.x 开始默认使用 CGLIB。', tags: ['AOP'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p023', category: 'Spring', type: 'fill', question: 'Spring Boot 的核心注解是什么？', options: [], answer: '@SpringBootApplication', explanation: '@SpringBootApplication 是 @Configuration、@EnableAutoConfiguration 和 @ComponentScan 的组合。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p024', category: 'Spring', type: 'judge', question: 'Spring 事务的传播行为 PROPAGATION_REQUIRES_NEW 会挂起当前事务，新建一个事务。', options: [], answer: '正确', explanation: 'REQUIRES_NEW 总是创建一个新事务，如果当前存在事务则挂起。内外事务互不影响。', tags: ['事务'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p025', category: 'Spring', type: 'choice', question: '以下哪种不是 Spring 注入的方式？', options: ['构造器注入', 'Setter 注入', '字段注入', '接口注入'], answer: '接口注入', explanation: 'Spring 支持构造器注入、Setter 注入和字段注入（@Autowired 在字段上）。推荐构造器注入，便于测试且能保证依赖不为 null。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p026', category: 'Spring', type: 'fill', question: 'Spring 中用来读取配置文件属性值的注解是什么？', options: [], answer: '@Value', explanation: '@Value("${property.name}") 可以注入配置文件中的值，配合 @ConfigurationProperties 可以批量绑定。', tags: ['注解'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p027', category: 'Spring', type: 'choice', question: 'MyBatis 中 #{} 和 ${} 的区别？', options: ['#{} 是预编译占位符防 SQL 注入，${} 是字符串替换', '#{} 是字符串替换，${} 是预编译', '两者完全一样', '#{} 只能用于查询'], answer: '#{} 是预编译占位符防 SQL 注入，${} 是字符串替换', explanation: '#{} 会用 ? 占位符预编译，安全防注入；${} 直接拼接 SQL，有注入风险，一般用于动态表名/列名。', tags: ['MyBatis'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p028', category: 'Spring', type: 'judge', question: 'Spring Boot Actuator 可以提供应用的健康检查、指标监控等端点。', options: [], answer: '正确', explanation: 'Actuator 提供 /health、/metrics、/info 等端点，用于应用监控和管理。', tags: ['监控'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p029', category: 'Spring', type: 'choice', question: 'Spring Cloud Gateway 和 Zuul 的主要区别？', options: ['Gateway 基于 WebFlux 异步非阻塞，Zuul 1.x 基于 Servlet 阻塞', 'Gateway 不能做限流', 'Zuul 性能更好', 'Gateway 不支持路由'], answer: 'Gateway 基于 WebFlux 异步非阻塞，Zuul 1.x 基于 Servlet 阻塞', explanation: 'Spring Cloud Gateway 基于 Spring WebFlux，使用 Netty，异步非阻塞，性能更好。Zuul 1.x 基于 Servlet，是阻塞模型。', tags: ['网关'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p030', category: 'Spring', type: 'judge', question: 'Spring Bean 的生命周期包括：实例化 → 属性赋值 → 初始化 → 使用 → 销毁。', options: [], answer: '正确', explanation: '完整的 Bean 生命周期：实例化 → 属性填充 → BeanNameAware → BeanFactoryAware → postProcessBeforeInitialization → @PostConstruct → InitializingBean → postProcessAfterInitialization → 使用 → @PreDestroy → 销毁。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── SpringCloud (10) ──
  { id: 'p031', category: 'SpringCloud', type: 'choice', question: 'Spring Cloud 中哪个组件用于服务注册与发现？', options: ['Nacos / Eureka', 'Ribbon', 'Feign', 'Gateway'], answer: 'Nacos / Eureka', explanation: 'Nacos 和 Eureka 是服务注册中心，管理微服务的注册和发现。Nacos 同时支持配置管理，是 Alibaba 开源的。', tags: ['注册中心'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p032', category: 'SpringCloud', type: 'judge', question: 'OpenFeign 是一个声明式的 HTTP 客户端，用于微服务间的远程调用。', options: [], answer: '正确', explanation: 'OpenFeign 通过接口 + 注解的方式定义远程调用，集成了 Ribbon 做负载均衡。', tags: ['RPC'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p033', category: 'SpringCloud', type: 'choice', question: 'CAP 理论中，Nacos 默认选择的是？', options: ['AP（可用性 + 分区容错）', 'CP（一致性 + 分区容错）', 'CA（一致性 + 可用性）', '都不选'], answer: 'AP（可用性 + 分区容错）', explanation: 'Nacos 默认是 AP 模式，保证可用性。也可以通过配置切换到 CP 模式。Eureka 也是 AP。', tags: ['分布式理论'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p034', category: 'SpringCloud', type: 'fill', question: 'Spring Cloud 中用于实现负载均衡的客户端组件叫什么？', options: [], answer: 'Spring Cloud LoadBalancer', explanation: 'Spring Cloud LoadBalancer 已取代 Ribbon 成为官方推荐的负载均衡器。Ribbon 已进入维护模式。', tags: ['负载均衡'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p035', category: 'SpringCloud', type: 'choice', question: 'Sentinel 的主要功能是？', options: ['流量控制和熔断降级', '服务注册', '配置管理', 'API 网关'], answer: '流量控制和熔断降级', explanation: 'Sentinel 是 Alibaba 开源的流量防卫兵，提供流量控制、熔断降级、系统负载保护等功能。', tags: ['熔断'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p036', category: 'SpringCloud', type: 'judge', question: '分布式配置中心可以动态刷新配置，不需要重启服务。', options: [], answer: '正确', explanation: 'Nacos Config、Spring Cloud Config 等配合 @RefreshScope 或 RefreshEvent 可以实现配置热更新，无需重启。', tags: ['配置'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p037', category: 'SpringCloud', type: 'choice', question: '以下哪个不是服务熔断的状态？', options: ['CLOSED（关闭）', 'OPEN（打开）', 'HALF_OPEN（半开）', 'LOCKED（锁定）'], answer: 'LOCKED（锁定）', explanation: '熔断器有三种状态：CLOSED（正常调用）、OPEN（熔断拒绝请求）、HALF_OPEN（尝试放行部分请求探测恢复）。', tags: ['熔断'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p038', category: 'SpringCloud', type: 'judge', question: 'Spring Cloud Gateway 支持动态路由。', options: [], answer: '正确', explanation: 'Gateway 支持通过编码或配置中心（如 Nacos）实现动态路由，运行时修改路由规则无需重启。', tags: ['网关'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p039', category: 'SpringCloud', type: 'fill', question: '分布式链路追踪系统中，每条请求链路的唯一标识叫什么？', options: [], answer: 'TraceId', explanation: 'TraceId 标识一次完整的请求链路。SpanId 标识链路中的每个节点。常用于 SkyWalking、Zipkin、Sleuth 等。', tags: ['链路追踪'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p040', category: 'SpringCloud', type: 'choice', question: '分布式事务的常见解决方案不包括？', options: ['Seata (AT/TCC/Saga)', 'RabbitMQ 消息队列', '本地消息表', '单机数据库事务'], answer: '单机数据库事务', explanation: '单机数据库事务只能保证同一个数据库内的一致性。分布式事务需要 Seata、消息队列最终一致性、TCC、Saga 等方案。', tags: ['分布式事务'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── Vue/React (15) ──
  { id: 'p041', category: 'Vue', type: 'choice', question: 'Vue 3 中 ref 和 reactive 的区别？', options: ['ref 可以包装任意类型，reactive 只能包装对象', 'ref 只能包装对象', '两者完全一样', 'reactive 性能更好'], answer: 'ref 可以包装任意类型，reactive 只能包装对象', explanation: 'ref 适合基本类型和对象类型，通过 .value 访问；reactive 只能用于对象类型，直接访问属性。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p042', category: 'Vue', type: 'judge', question: 'Vue 3 的组合式 API（Composition API）可以替代 Options API。', options: [], answer: '正确', explanation: 'Vue 3 同时支持 Composition API 和 Options API，Composition API 在逻辑复用和组织方面更灵活。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p043', category: 'Vue', type: 'fill', question: 'Vue 中用于组件间通信的状态管理库叫什么？', options: [], answer: 'Pinia', explanation: 'Pinia 是 Vue 官方推荐的状态管理库，取代了 Vuex。更轻量、更好的 TypeScript 支持。', tags: ['状态管理'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p044', category: 'Vue', type: 'choice', question: 'v-if 和 v-show 的区别？', options: ['v-if 控制 DOM 是否存在，v-show 控制 display 属性', 'v-show 是条件渲染，v-if 是显示隐藏', '两者完全一样', 'v-if 性能更好'], answer: 'v-if 控制 DOM 是否存在，v-show 控制 display 属性', explanation: 'v-if 是真正的条件渲染，切换时销毁/重建 DOM；v-show 只是切换 CSS display 属性。频繁切换用 v-show，条件变化少用 v-if。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p045', category: 'Vue', type: 'judge', question: 'Vue 3 的 computed 属性默认是只读的。', options: [], answer: '正确', explanation: 'computed 默认返回只读的 ref。可以传 getter/setter 对象创建可写计算属性。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p046', category: 'React', type: 'choice', question: 'React 中 useState 的更新是同步的还是异步的？', options: ['异步（批量更新）', '同步的', '有时同步有时异步', '取决于数据大小'], answer: '异步（批量更新）', explanation: 'React 18 中，所有状态更新都是批量异步的，React 会在事件处理完后统一重新渲染。', tags: ['Hooks'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p047', category: 'React', type: 'choice', question: 'useEffect 的第二个参数为空数组 [] 表示？', options: ['只在组件挂载时执行一次', '每次渲染都执行', '永远不会执行', '组件卸载时执行'], answer: '只在组件挂载时执行一次', explanation: '[] 表示依赖不变，只在 mounted 时执行一次。如果不传第二个参数，则每次渲染都执行。返回的函数在 unmounted 时执行。', tags: ['Hooks'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p048', category: 'React', type: 'judge', question: 'React 中不能直接修改 state，必须使用 setState。', options: [], answer: '正确', explanation: 'React 依赖不可变数据来检测变化，直接修改 state 不会触发重新渲染。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p049', category: 'Vue', type: 'choice', question: 'Vue Router 的导航守卫中，哪个在路由确认前被调用？', options: ['beforeEach', 'afterEach', 'beforeResolve', 'beforeEnter'], answer: 'beforeEach', explanation: '全局前置守卫 beforeEach 在导航触发时最先被调用。beforeResolve 在所有组件内守卫和异步路由组件解析后调用。afterEach 是后置钩子。', tags: ['路由'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p050', category: 'React', type: 'fill', question: 'React 中用于优化子组件不必要的重新渲染的高阶组件叫什么？', options: [], answer: 'React.memo', explanation: 'React.memo 是高阶组件，对 props 做浅比较，props 不变则跳过渲染。类组件可用 PureComponent。', tags: ['优化'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p051', category: 'Vue', type: 'judge', question: 'Vue 3 中 watch 和 watchEffect 的区别是 watchEffect 自动追踪依赖。', options: [], answer: '正确', explanation: 'watchEffect 会自动追踪回调中用到的响应式数据作为依赖，立即执行一次。watch 需要明确指定监听源，默认惰性执行。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p052', category: 'React', type: 'choice', question: 'React 中的 key 属性作用是什么？', options: ['帮助 React 识别哪些元素变化了', '设置 CSS 类名', '设置组件的 ID', '以上都不是'], answer: '帮助 React 识别哪些元素变化了', explanation: 'key 帮助 React 的 diff 算法识别元素是否改变、添加或移除。应该用稳定唯一的 ID，避免使用数组索引。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p053', category: 'Vue', type: 'fill', question: 'Vue 3 中 setup 语法的语法糖叫什么？', options: [], answer: '<script setup>', explanation: '<script setup> 是编译时的语法糖，在 SFC 中使用更简洁的组合式 API，无需手动 return。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p054', category: 'React', type: 'judge', question: 'React Hooks 只能在函数组件顶层调用，不能在循环/条件/嵌套函数中调用。', options: [], answer: '正确', explanation: 'Hooks 依赖调用顺序来关联状态，必须在每次渲染时以相同顺序调用。', tags: ['Hooks'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p055', category: 'Vue', type: 'choice', question: 'Vue 中 $nextTick 的作用是？', options: ['在下次 DOM 更新后执行回调', '立即执行回调', '延迟一秒执行', '在组件销毁时执行'], answer: '在下次 DOM 更新后执行回调', explanation: '$nextTick 将回调延迟到下次 DOM 更新循环之后执行，用于在数据变化后等待 DOM 完成更新。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── JavaScript/TypeScript (15) ──
  { id: 'p056', category: 'JavaScript', type: 'choice', question: 'let、const 和 var 的区别？', options: ['let/const 有块级作用域，var 没有', 'let/const 会被提升，var 不会', 'let 不能被重新赋值', 'const 可以重新赋值'], answer: 'let/const 有块级作用域，var 没有', explanation: 'let 和 const 有块级作用域、不存在变量提升、有暂时性死区。const 声明常量不可重新赋值（但对象属性可变）。', tags: ['ES6'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p057', category: 'JavaScript', type: 'judge', question: 'JavaScript 中 null == undefined 的结果是 true。', options: [], answer: '正确', explanation: '使用 == 时 null 和 undefined 相等（隐式类型转换），但 null === undefined 为 false。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p058', category: 'JavaScript', type: 'choice', question: '闭包（Closure）是指？', options: ['函数可以访问其外部作用域的变量', '函数内部定义的函数', '一个回调函数', '箭头函数'], answer: '函数可以访问其外部作用域的变量', explanation: '闭包 = 函数 + 该函数能访问的外部词法环境。即使外部函数已执行完毕，闭包仍可访问其变量。', tags: ['核心概念'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p059', category: 'JavaScript', type: 'fill', question: '将类数组对象转为真正数组的方法是什么？', options: [], answer: 'Array.from()', explanation: 'Array.from(arrayLike) 可以将类数组（如 arguments、NodeList）转为数组。也可用 [...arrayLike] 展开运算符。', tags: ['ES6'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p060', category: 'JavaScript', type: 'choice', question: 'Promise 的三种状态是？', options: ['pending、fulfilled、rejected', 'start、running、done', 'wait、success、error', 'init、progress、end'], answer: 'pending、fulfilled、rejected', explanation: 'Promise 初始为 pending，只能单向转移：pending → fulfilled 或 pending → rejected。状态不可逆。', tags: ['异步'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p061', category: 'JavaScript', type: 'judge', question: 'async 函数始终返回一个 Promise。', options: [], answer: '正确', explanation: 'async 函数返回的值会被自动包装成 Promise。如果函数内抛出异常，返回 rejected Promise。', tags: ['异步'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p062', category: 'JavaScript', type: 'choice', question: '事件冒泡和事件捕获的执行顺序是？', options: ['捕获 → 目标 → 冒泡', '冒泡 → 目标 → 捕获', '目标 → 捕获 → 冒泡', '随机顺序'], answer: '捕获 → 目标 → 冒泡', explanation: 'DOM 事件流三个阶段：捕获阶段（从 window 到目标）、目标阶段、冒泡阶段（从目标到 window）。addEventListener 默认在冒泡阶段触发。', tags: ['DOM'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p063', category: 'JavaScript', type: 'judge', question: 'JavaScript 中箭头函数有自己的 this 绑定。', options: [], answer: '错误', explanation: '箭头函数没有自己的 this，它的 this 继承自外层作用域（词法作用域）。所以不能用箭头函数做构造函数。', tags: ['ES6'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p064', category: 'JavaScript', type: 'choice', question: '深拷贝和浅拷贝的区别？', options: ['深拷贝复制所有层级的对象，浅拷贝只复制第一层', '深拷贝更快', '浅拷贝更占内存', '没有区别'], answer: '深拷贝复制所有层级的对象，浅拷贝只复制第一层', explanation: '浅拷贝（展开运算符、Object.assign）只复制第一层属性，嵌套对象仍是引用。深拷贝（JSON.parse+stringify、structuredClone）完整复制所有层级。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p065', category: 'JavaScript', type: 'fill', question: 'ES6 中用于函数参数默认值的语法中，当参数为 null 时是否会使用默认值？', options: [], answer: '不会', explanation: '只有参数为 undefined 时才使用默认值，null 不会被触发默认值。', tags: ['ES6'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p066', category: 'TypeScript', type: 'choice', question: 'TypeScript 中 interface 和 type 的区别？', options: ['interface 可被继承(extends)，type 不可', 'interface 不能描述对象类型', 'type 不能描述函数', '两者完全一样'], answer: 'interface 可被继承(extends)，type 不可', explanation: 'interface 支持声明合并和 extends。type 可以定义联合类型、交叉类型、元组等，更灵活。type 也可通过 & 交叉扩展。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p067', category: 'JavaScript', type: 'judge', question: 'typeof null 的结果是 "null"。', options: [], answer: '错误', explanation: 'typeof null 返回 "object"，这是 JavaScript 的历史遗留 bug。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p068', category: 'TypeScript', type: 'fill', question: 'TypeScript 中将类型变为可选（Partial）和必须（Required）的工具类型叫什么？', options: [], answer: 'Partial 和 Required', explanation: 'Partial<T> 将所有属性变为可选，Required<T> 将所有属性变为必选。还有 Pick、Omit、Record 等工具类型。', tags: ['工具类型'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p069', category: 'JavaScript', type: 'choice', question: 'Event Loop 中宏任务和微任务的执行顺序？', options: ['先清空微任务队列，再执行一个宏任务', '先执行宏任务，再清空微任务', '交替执行', '随机顺序'], answer: '先清空微任务队列，再执行一个宏任务', explanation: '每次执行一个宏任务（setTimeout、setInterval、I/O），然后清空微任务队列（Promise.then、MutationObserver），再进入下一个宏任务循环。', tags: ['异步'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p070', category: 'TypeScript', type: 'judge', question: 'TypeScript 的 any 类型会跳过类型检查。', options: [], answer: '正确', explanation: 'any 类型关闭了类型检查，应尽量避免使用。推荐使用 unknown（需要类型收窄后才能使用）作为替代。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── Python (10) ──
  { id: 'p071', category: 'Python', type: 'choice', question: 'Python 中列表和元组的区别？', options: ['列表可变，元组不可变', '列表不可变，元组可变', '两者完全一样', '元组可以增删元素'], answer: '列表可变，元组不可变', explanation: '列表（list）可修改，元组（tuple）一旦创建不可修改。元组可用作字典的 key，列表不行。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p072', category: 'Python', type: 'judge', question: 'Python 中 is 比较的是值，== 比较的是引用。', options: [], answer: '错误', explanation: '正好相反：is 比较对象的内存地址（引用），== 比较对象的值。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p073', category: 'Python', type: 'fill', question: 'Python 中用于列表推导式的关键字是什么？', options: [], answer: 'for 和 in', explanation: '列表推导式语法：[expression for item in iterable if condition]。可以快速生成列表。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p074', category: 'Python', type: 'choice', question: '装饰器（Decorator）的作用是？', options: ['在不修改原函数的情况下增加功能', '装饰类名', '压缩代码', '删除函数'], answer: '在不修改原函数的情况下增加功能', explanation: '装饰器是一个接收函数并返回增强后函数的高阶函数，遵循开闭原则。用 @decorator 语法使用。', tags: ['高级'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p075', category: 'Python', type: 'choice', question: 'Python 的 GIL（全局解释器锁）影响什么？', options: ['多线程的 CPU 密集型任务性能', '多进程性能', '单线程性能', '异步 IO 性能'], answer: '多线程的 CPU 密集型任务性能', explanation: 'GIL 保证同一时间只有一个线程执行 Python 字节码，CPU 密集型任务用多进程（multiprocessing）代替多线程。IO 密集型任务不受影响。', tags: ['并发'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p076', category: 'Python', type: 'judge', question: 'Python 中 *args 接收关键字参数，**kwargs 接收位置参数。', options: [], answer: '错误', explanation: '正好相反：*args 接收多余的位置参数（tuple），**kwargs 接收多余的关键字参数（dict）。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p077', category: 'Python', type: 'fill', question: 'Python 中用于上下文管理的 with 语句依赖的两个魔术方法是什么？', options: [], answer: '__enter__ 和 __exit__', explanation: 'with 语句进入时调用 __enter__，退出时调用 __exit__（即使有异常也会调用，用于资源释放）。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p078', category: 'Python', type: 'choice', question: 'Python 中深拷贝用哪个模块？', options: ['copy', 'deepcopy', 'clone', 'duplicate'], answer: 'copy', explanation: 'import copy; copy.deepcopy(obj) 实现深拷贝。浅拷贝用 copy.copy()。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p079', category: 'Python', type: 'judge', question: 'Python 中的字典在 3.7+ 版本中保证插入顺序。', options: [], answer: '正确', explanation: 'Python 3.7 起 dict 保证按插入顺序迭代。3.6 是 CPython 的实现细节。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p080', category: 'Python', type: 'choice', question: 'Python 生成器和普通函数的区别？', options: ['生成器用 yield 返回，可以暂停和恢复', '生成器用 return 返回', '没有区别', '生成器不能迭代'], answer: '生成器用 yield 返回，可以暂停和恢复', explanation: '生成器使用 yield 关键字，每次 yield 暂停并保存状态，下次从暂停处继续。内存友好，适合处理大数据流。', tags: ['高级'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── AI 应用开发 (10) ──
  { id: 'p081', category: 'AI', type: 'choice', question: '大语言模型（LLM）的 Prompt 工程中，Few-shot 指的是？', options: ['在提示中给出少量示例', '减少提示字数', '多次提问', '使用最少的 tokens'], answer: '在提示中给出少量示例', explanation: 'Few-shot prompting 在提示中提供少量示例（通常 2-5 个），让模型学习示例的模式后回答问题。零示例是 Zero-shot。', tags: ['Prompt'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p082', category: 'AI', type: 'judge', question: 'RAG（检索增强生成）是指将检索系统与生成模型结合，先检索相关文档再生成回答。', options: [], answer: '正确', explanation: 'RAG 架构：用户提问 → 从知识库检索相关文档片段 → 将检索结果和问题一起给 LLM → 生成有据可查的回答。减少幻觉，提高准确性。', tags: ['RAG'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p083', category: 'AI', type: 'fill', question: 'LangChain 中用于将文档切分成小块的工具叫什么？', options: [], answer: 'TextSplitter', explanation: 'TextSplitter（如 RecursiveCharacterTextSplitter）将长文档按字符/Token 切分为小块，以便后续向量化和检索。', tags: ['LangChain'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p084', category: 'AI', type: 'choice', question: '向量数据库的主要用途是？', options: ['存储和检索文本的语义向量', '存储关系型数据', '替代 MySQL', '做数学计算'], answer: '存储和检索文本的语义向量', explanation: '向量数据库（如 Pinecone、Milvus、Chroma）存储 embedding 向量，支持相似度搜索，是 RAG 系统的核心组件。', tags: ['向量数据库'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p085', category: 'AI', type: 'choice', question: 'Embedding（嵌入）的作用是？', options: ['将文本转换成向量表示', '压缩图片', '加密数据', '格式化代码'], answer: '将文本转换成向量表示', explanation: 'Embedding 将文本、图片等转化为固定维度的向量，语义相近的内容向量距离近。是语义搜索和 RAG 的基础。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p086', category: 'AI', type: 'judge', question: 'Function Calling 允许 LLM 根据用户输入决定调用哪个函数并生成参数。', options: [], answer: '正确', explanation: 'Function Calling（工具调用）让 LLM 输出结构化的函数调用请求，程序执行后将结果返回给 LLM 继续生成。是 Agent 的基础能力。', tags: ['Agent'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p087', category: 'AI', type: 'fill', question: 'LLM 输出幻觉（Hallucination）指的是什么？', options: [], answer: '模型生成了看似合理但实际错误的信息', explanation: '幻觉是 LLM 编造了不存在的事实、引用、数据等。降低幻觉的方法：RAG、精细 Prompt、温度调低、使用 Grounding。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p088', category: 'AI', type: 'choice', question: 'AI Agent 的核心架构模式是？', options: ['感知 → 思考 → 行动（ReAct / 规划-执行）', '仅调用 API', '数据库查询', '文件读取'], answer: '感知 → 思考 → 行动（ReAct / 规划-执行）', explanation: 'Agent 通过 ReAct（推理+行动）循环：观察环境 → LLM 推理下一步 → 调用工具执行 → 观察结果 → 继续推理，直到完成任务。', tags: ['Agent'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p089', category: 'AI', type: 'judge', question: '微调（Fine-tuning）是指在预训练模型基础上用特定领域数据继续训练。', options: [], answer: '正确', explanation: 'Fine-tuning 在 base model 上用领域数据训练，使其适应特定任务。相比 Prompt Engineering 成本更高但效果更稳定。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p090', category: 'AI', type: 'choice', question: 'Token 在 LLM 中指的是？', options: ['文本被拆分的最小单元', 'API 密钥', '用户名', '密码'], answer: '文本被拆分的最小单元', explanation: 'Token 是模型处理文本的基本单位，英文约 1 token ≈ 0.75 个词，中文约 1 token ≈ 1 个汉字。模型按 token 计费和限制上下文长度。', tags: ['基础'], isFavorite: false, isWrong: false, createdAt: 0 },

  // ── 网络与OS (5) ──
  { id: 'p091', category: '网络与OS', type: 'choice', question: 'HTTP 状态码 301 和 302 的区别？', options: ['301 永久重定向，302 临时重定向', '301 临时重定向，302 永久重定向', '两者完全一样', '301 表示错误'], answer: '301 永久重定向，302 临时重定向', explanation: '301 表示资源永久移动，浏览器会缓存；302 表示临时移动，每次仍请求原 URL。', tags: ['HTTP'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p092', category: '网络与OS', type: 'judge', question: 'TCP 三次握手的过程是：SYN → SYN-ACK → ACK。', options: [], answer: '正确', explanation: '客户端发送 SYN，服务端回复 SYN-ACK，客户端再回复 ACK。三次握手后才能建立连接。', tags: ['TCP'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p093', category: '网络与OS', type: 'fill', question: 'HTTP/2 相比 HTTP/1.1 最重要的改进是什么？（多路复用技术的名称）', options: [], answer: 'Multiplexing（多路复用）', explanation: 'HTTP/2 的多路复用允许在同一个 TCP 连接上并行传输多个请求/响应，解决了 HTTP/1.1 的队头阻塞问题。', tags: ['HTTP'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p094', category: '网络与OS', type: 'choice', question: '进程和线程的区别？', options: ['进程是资源分配的最小单位，线程是 CPU 调度的最小单位', '线程是进程的一种', '进程比线程小', '没有区别'], answer: '进程是资源分配的最小单位，线程是 CPU 调度的最小单位', explanation: '进程拥有独立的内存空间，线程共享进程的内存。进程间通信需要 IPC，线程间通信更简单但需要注意同步。', tags: ['OS'], isFavorite: false, isWrong: false, createdAt: 0 },
  { id: 'p095', category: '网络与OS', type: 'judge', question: 'HTTPS 使用 TLS/SSL 在 HTTP 和 TCP 之间增加了一层加密。', options: [], answer: '正确', explanation: 'HTTPS = HTTP over TLS/SSL。TLS 握手后建立加密通道，保证通信的机密性、完整性和身份认证。', tags: ['安全'], isFavorite: false, isWrong: false, createdAt: 0 }
]
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: add 95 preset interview questions across 9 categories"
```

---

### Task 7: 首页仪表盘

**Files:**
- Modify: `src/pages/HomePage.vue`

- [ ] **Step 1: 实现首页**

```html
<template>
  <div>
    <h1 class="text-xl font-bold mb-6">今日学习</h1>

    <!-- 统计卡片 -->
    <div class="grid grid-cols-3 gap-3 mb-6">
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border dark:border-gray-700">
        <div class="text-3xl font-bold text-blue-500">{{ dueCount }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">待复习</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border dark:border-gray-700">
        <div class="text-3xl font-bold text-green-500">{{ todayReviewed }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">今日已刷</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border dark:border-gray-700">
        <div class="text-3xl font-bold text-orange-500">{{ streak }}</div>
        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">连续打卡</div>
      </div>
    </div>

    <!-- 进度环 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 flex flex-col items-center mb-6">
      <div class="relative w-32 h-32 mb-3">
        <svg class="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="8"
            class="text-gray-200 dark:text-gray-700" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="8"
            class="text-blue-500" stroke-linecap="round"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="progressOffset" />
        </svg>
        <div class="absolute inset-0 flex items-center justify-center text-lg font-bold">
          {{ Math.round(progressPercent) }}%
        </div>
      </div>
      <p class="text-sm text-gray-500 dark:text-gray-400">今日目标 {{ dailyGoal }} 题</p>
    </div>

    <!-- 快捷入口 -->
    <div class="grid grid-cols-2 gap-3 mb-6">
      <router-link to="/questions?tab=wrong"
        class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 hover:border-red-300 dark:hover:border-red-700 transition-colors">
        <div class="text-2xl mb-1">📝</div>
        <div class="font-medium text-sm">错题本</div>
        <div class="text-xs text-gray-400">{{ wrongCount }} 道</div>
      </router-link>
      <router-link to="/questions?tab=favorite"
        class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 hover:border-yellow-300 dark:hover:border-yellow-700 transition-colors">
        <div class="text-2xl mb-1">⭐</div>
        <div class="font-medium text-sm">收藏夹</div>
        <div class="text-xs text-gray-400">{{ favoriteCount }} 道</div>
      </router-link>
    </div>

    <!-- 开始刷题 -->
    <router-link to="/review"
      class="block w-full py-3 text-center rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors">
      {{ dueCount > 0 ? `开始刷题（${dueCount} 道待复习）` : '学习新题目' }}
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStorage } from '../composables/useStorage.js'

const { data } = useStorage()

const now = Date.now()
const today = new Date().toISOString().slice(0, 10)

const dueCount = computed(() =>
  data.value.reviewLogs.filter(l => l.nextReviewAt > 0 && l.nextReviewAt <= now).length
)

const todayRecord = computed(() =>
  data.value.dailyRecords.find(r => r.date === today)
)

const todayReviewed = computed(() => todayRecord.value?.reviewedCount || 0)

const dailyGoal = computed(() => data.value.settings.dailyGoal)

const progressPercent = computed(() =>
  Math.min(100, (todayReviewed.value / dailyGoal.value) * 100)
)

const circumference = 2 * Math.PI * 42 // ~264
const progressOffset = computed(() =>
  circumference * (1 - progressPercent.value / 100)
)

// 连续打卡天数
const streak = computed(() => {
  let count = 0
  const dates = data.value.dailyRecords.map(r => r.date).sort().reverse()
  const d = new Date()
  for (let i = 0; i < 365; i++) {
    const s = d.toISOString().slice(0, 10)
    if (dates.includes(s)) {
      count++
      d.setDate(d.getDate() - 1)
    } else if (s === today) {
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return count
})

const wrongCount = computed(() => data.value.questions.filter(q => q.isWrong).length)
const favoriteCount = computed(() => data.value.questions.filter(q => q.isFavorite).length)
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement home dashboard with stats and quick entries"
```

---

### Task 8: 题库页

**Files:**
- Modify: `src/pages/QuestionList.vue`

- [ ] **Step 1: 实现题库页**

```html
<template>
  <div>
    <div class="flex items-center gap-3 mb-4">
      <h1 class="text-xl font-bold">题库</h1>
      <span class="text-sm text-gray-400">共 {{ filteredQuestions.length }} 道</span>
    </div>

    <!-- Tab 切换 -->
    <div class="flex gap-1 mb-4 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg text-sm">
      <button v-for="tab in tabs" :key="tab.key" @click="activeTab = tab.key"
        class="flex-1 py-1.5 rounded-md transition-colors"
        :class="activeTab === tab.key ? 'bg-white dark:bg-gray-700 shadow-sm font-medium' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'">
        {{ tab.label }}
      </button>
    </div>

    <!-- 搜索 + 筛选 -->
    <div class="flex gap-2 mb-4">
      <input v-model="search" type="text" placeholder="搜索题目..."
        class="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      <select v-model="categoryFilter"
        class="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm">
        <option value="">全部分类</option>
        <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
      </select>
    </div>

    <!-- 题目列表 -->
    <EmptyState v-if="filteredQuestions.length === 0" icon="📭"
      :message="search ? '没有匹配的题目' : '还没有题目'"
      :action-label="search ? '' : '去添加第一题'"
      @action="$router.push('/add')" />

    <div v-else class="space-y-2">
      <div v-for="q in filteredQuestions" :key="q.id"
        class="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
        <div class="flex items-start justify-between gap-2">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span class="text-xs px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">{{ q.category }}</span>
              <span class="text-xs text-gray-400">{{ q.type === 'choice' ? '选择题' : q.type === 'fill' ? '填空题' : '判断题' }}</span>
            </div>
            <p class="text-sm line-clamp-2">{{ q.question }}</p>
          </div>
          <div class="flex gap-1 shrink-0">
            <button @click="toggleFavorite(q)"
              class="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
              :class="q.isFavorite ? 'text-yellow-500' : 'text-gray-300'">⭐</button>
            <button @click="$router.push(`/add/${q.id}`)"
              class="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 text-sm">✏️</button>
            <button @click="deleteQuestion(q)"
              class="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 text-sm">🗑</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStorage } from '../composables/useStorage.js'
import { useConfirm } from '../composables/useConfirm.js'
import { useToast } from '../composables/useToast.js'
import EmptyState from '../components/EmptyState.vue'

const route = useRoute()
const { data } = useStorage()
const confirm = useConfirm()
const toast = useToast()

const activeTab = ref(route.query.tab || 'all')
const search = ref('')
const categoryFilter = ref('')

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'wrong', label: '错题本' },
  { key: 'favorite', label: '收藏夹' }
]

const categories = computed(() => {
  const cats = new Set(data.value.questions.map(q => q.category))
  return [...cats].sort()
})

const filteredQuestions = computed(() => {
  let list = data.value.questions
  if (activeTab.value === 'wrong') list = list.filter(q => q.isWrong)
  if (activeTab.value === 'favorite') list = list.filter(q => q.isFavorite)
  if (search.value) {
    const kw = search.value.toLowerCase()
    list = list.filter(q => q.question.toLowerCase().includes(kw) || q.answer.toLowerCase().includes(kw))
  }
  if (categoryFilter.value) list = list.filter(q => q.category === categoryFilter.value)
  return list
})

function toggleFavorite(q) {
  q.isFavorite = !q.isFavorite
  toast.show(q.isFavorite ? '已收藏' : '已取消收藏')
}

async function deleteQuestion(q) {
  const ok = await confirm.show(`确定删除「${q.question.slice(0, 30)}...」吗？`)
  if (!ok) return
  const idx = data.value.questions.findIndex(t => t.id === q.id)
  if (idx > -1) data.value.questions.splice(idx, 1)
  data.value.reviewLogs = data.value.reviewLogs.filter(l => l.questionId !== q.id)
  toast.show('已删除')
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement question list with tabs, search, filter, and actions"
```

---

### Task 9: 题目表单页（添加/编辑）

**Files:**
- Modify: `src/pages/QuestionForm.vue`

- [ ] **Step 1: 实现添加/编辑表单**

```html
<template>
  <div>
    <h1 class="text-xl font-bold mb-6">{{ isEdit ? '编辑题目' : '添加题目' }}</h1>

    <form @submit.prevent="save" class="space-y-4 bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700">
      <!-- 分类 -->
      <div>
        <label class="block text-sm font-medium mb-1">分类</label>
        <div class="flex gap-2 flex-wrap">
          <select v-model="form.category"
            class="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm">
            <option value="">选择分类</option>
            <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
          </select>
          <input v-model="newCategory" type="text" placeholder="新分类名" class="w-24 px-2 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm" />
          <button type="button" @click="addCategory" class="px-3 py-2 text-sm bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">+</button>
        </div>
      </div>

      <!-- 题型 -->
      <div>
        <label class="block text-sm font-medium mb-1">题型</label>
        <div class="flex gap-2">
          <button type="button" v-for="t in types" :key="t.value" @click="form.type = t.value"
            class="px-3 py-1.5 text-sm rounded-lg border transition-colors"
            :class="form.type === t.value ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'">
            {{ t.label }}
          </button>
        </div>
      </div>

      <!-- 题目 -->
      <div>
        <label class="block text-sm font-medium mb-1">题目</label>
        <textarea v-model="form.question" rows="3" required placeholder="输入题目内容..."
          class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm resize-none" />
      </div>

      <!-- 选项（仅选择题） -->
      <div v-if="form.type === 'choice'">
        <label class="block text-sm font-medium mb-1">选项</label>
        <div class="space-y-2">
          <div v-for="(opt, i) in form.options" :key="i" class="flex items-center gap-2">
            <span class="text-xs text-gray-400 w-5">{{ ['A','B','C','D'][i] }}</span>
            <input v-model="form.options[i]" type="text" :placeholder="`选项 ${['A','B','C','D'][i]}`"
              class="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm" />
            <button type="button" @click="form.options.splice(i, 1)" v-if="form.options.length > 2"
              class="text-gray-400 hover:text-red-500 text-sm">✕</button>
          </div>
        </div>
        <button type="button" @click="form.options.push('')" v-if="form.options.length < 6"
          class="mt-2 text-sm text-blue-500 hover:text-blue-600">+ 添加选项</button>
      </div>

      <!-- 答案 -->
      <div>
        <label class="block text-sm font-medium mb-1">
          {{ form.type === 'judge' ? '答案' : '正确答案' }}
        </label>
        <select v-if="form.type === 'choice'" v-model="form.answer"
          class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm">
          <option value="">选择正确选项</option>
          <option v-for="(opt, i) in form.options" :key="i" :value="opt" :disabled="!opt">{{ ['A','B','C','D'][i] }}. {{ opt }}</option>
        </select>
        <select v-else-if="form.type === 'judge'" v-model="form.answer"
          class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm">
          <option value="">选择答案</option>
          <option value="正确">正确</option>
          <option value="错误">错误</option>
        </select>
        <input v-else v-model="form.answer" type="text" required placeholder="输入参考答案"
          class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm" />
      </div>

      <!-- 解析 -->
      <div>
        <label class="block text-sm font-medium mb-1">解析 <span class="text-gray-400 font-normal">(选填)</span></label>
        <textarea v-model="form.explanation" rows="2" placeholder="输入题目解析..."
          class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm resize-none" />
      </div>

      <!-- 标签 -->
      <div>
        <label class="block text-sm font-medium mb-1">标签</label>
        <div class="flex gap-2 flex-wrap">
          <span v-for="(tag, i) in form.tags" :key="i"
            class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-xs">
            {{ tag }}
            <button type="button" @click="form.tags.splice(i, 1)" class="text-gray-400 hover:text-red-500">✕</button>
          </span>
          <input v-model="tagInput" type="text" placeholder="输入标签后回车"
            class="w-24 px-2 py-0.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
            @keydown.enter.prevent="addTag" />
        </div>
      </div>

      <button type="submit"
        class="w-full py-2.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors">
        {{ isEdit ? '保存修改' : '添加题目' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStorage } from '../composables/useStorage.js'
import { useToast } from '../composables/useToast.js'

const route = useRoute()
const router = useRouter()
const { data } = useStorage()
const toast = useToast()

const isEdit = computed(() => !!route.params.id)

const types = [
  { value: 'choice', label: '选择题' },
  { value: 'fill', label: '填空题' },
  { value: 'judge', label: '判断题' }
]

const form = ref({
  category: '',
  type: 'choice',
  question: '',
  options: ['', '', '', ''],
  answer: '',
  explanation: '',
  tags: []
})

const newCategory = ref('')
const tagInput = ref('')

const categories = computed(() => data.value.settings.categories)

function addCategory() {
  const name = newCategory.value.trim()
  if (name && !categories.value.includes(name)) {
    data.value.settings.categories.push(name)
    form.value.category = name
    newCategory.value = ''
  }
}

function addTag() {
  const name = tagInput.value.trim()
  if (name && !form.value.tags.includes(name)) {
    form.value.tags.push(name)
  }
  tagInput.value = ''
}

onMounted(() => {
  if (isEdit.value) {
    const q = data.value.questions.find(t => t.id === route.params.id)
    if (q) {
      form.value = {
        category: q.category,
        type: q.type,
        question: q.question,
        options: q.type === 'choice' ? [...q.options] : ['', '', '', ''],
        answer: q.answer,
        explanation: q.explanation,
        tags: [...q.tags]
      }
    }
  }
})

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function save() {
  if (!form.value.category) { toast.show('请选择分类'); return }
  if (!form.value.question.trim()) { toast.show('请输入题目'); return }
  if (!form.value.answer) { toast.show('请输入答案'); return }

  if (isEdit.value) {
    const q = data.value.questions.find(t => t.id === route.params.id)
    if (q) {
      Object.assign(q, {
        category: form.value.category,
        type: form.value.type,
        question: form.value.question.trim(),
        options: form.value.type === 'choice' ? form.value.options.filter(o => o.trim()) : [],
        answer: form.value.answer,
        explanation: form.value.explanation.trim(),
        tags: form.value.tags
      })
    }
    toast.show('已保存')
  } else {
    data.value.questions.push({
      id: generateId(),
      category: form.value.category,
      type: form.value.type,
      question: form.value.question.trim(),
      options: form.value.type === 'choice' ? form.value.options.filter(o => o.trim()) : [],
      answer: form.value.answer,
      explanation: form.value.explanation.trim(),
      tags: form.value.tags,
      isFavorite: false,
      isWrong: false,
      createdAt: Date.now()
    })
    toast.show('已添加')
  }
  router.push('/questions')
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement add/edit question form"
```

---

### Task 10: 刷题页（核心）

**Files:**
- Modify: `src/pages/ReviewPage.vue`

- [ ] **Step 1: 实现刷题页**

```html
<template>
  <div>
    <!-- 未开始：选择模式 -->
    <div v-if="!started" class="text-center py-12">
      <div class="text-4xl mb-4">📚</div>
      <h1 class="text-xl font-bold mb-2">开始刷题</h1>
      <p class="text-sm text-gray-500 mb-6">
        {{ dueQuestions.length > 0 ? `${dueQuestions.length} 道题目等待复习` : '没有待复习的题目，来做几道新题吧' }}
      </p>
      <div class="flex gap-3 justify-center mb-4">
        <button @click="start('review')" v-if="dueQuestions.length > 0"
          class="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium">
          复习待办 ({{ dueQuestions.length }})
        </button>
        <button @click="start('new')" class="px-6 py-2.5 rounded-xl bg-green-500 hover:bg-green-600 text-white font-medium">
          新题目 ({{ newQuestionCount }})
        </button>
      </div>
      <button @click="start('all')" class="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
        混合刷题 ({{ totalCount }} 道)
      </button>
    </div>

    <!-- 答题中 -->
    <div v-else-if="currentQuestion">
      <!-- 进度条 -->
      <div class="flex items-center gap-2 mb-4 text-sm text-gray-400">
        <span>{{ sessionIndex + 1 }} / {{ sessionQuestions.length }}</span>
        <div class="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div class="h-full bg-blue-500 rounded-full transition-all" :style="{ width: ((sessionIndex + 1) / sessionQuestions.length) * 100 + '%' }"></div>
        </div>
      </div>

      <!-- 题目卡片 -->
      <div class="bg-white dark:bg-gray-800 rounded-xl p-6 border dark:border-gray-700 mb-4">
        <div class="flex items-center gap-2 mb-3">
          <span class="text-xs px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">{{ currentQuestion.category }}</span>
          <span class="text-xs text-gray-400">{{ currentQuestion.type === 'choice' ? '选择题' : currentQuestion.type === 'fill' ? '填空题' : '判断题' }}</span>
        </div>
        <p class="text-base mb-4">{{ currentQuestion.question }}</p>

        <!-- 选择题 -->
        <div v-if="currentQuestion.type === 'choice'" class="space-y-2">
          <button v-for="(opt, i) in currentQuestion.options" :key="i" @click="submitAnswer(opt)"
            v-show="!submitted"
            class="w-full text-left px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 text-sm transition-colors">
            <span class="text-gray-400 mr-2">{{ ['A','B','C','D'][i] }}.</span>{{ opt }}
          </button>
        </div>

        <!-- 填空题 -->
        <div v-if="currentQuestion.type === 'fill'" v-show="!submitted">
          <input v-model="userAnswer" type="text" placeholder="输入你的答案..."
            class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
            @keydown.enter="submitAnswer(userAnswer)" />
          <button @click="submitAnswer(userAnswer)" class="mt-3 px-4 py-2 rounded-lg bg-blue-500 text-white text-sm hover:bg-blue-600">
            提交
          </button>
        </div>

        <!-- 判断题 -->
        <div v-if="currentQuestion.type === 'judge'" v-show="!submitted" class="flex gap-3">
          <button @click="submitAnswer('正确')" class="flex-1 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 text-sm">正确</button>
          <button @click="submitAnswer('错误')" class="flex-1 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 text-sm">错误</button>
        </div>

        <!-- 结果反馈 -->
        <div v-if="submitted" class="mt-4 p-4 rounded-lg" :class="isCorrect ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-lg">{{ isCorrect ? '✅ 回答正确！' : '❌ 回答错误' }}</span>
          </div>
          <p class="text-sm text-gray-600 dark:text-gray-300">正确答案：<strong>{{ currentQuestion.answer }}</strong></p>
          <p v-if="currentQuestion.explanation" class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ currentQuestion.explanation }}</p>
          <button @click="nextQuestion" class="mt-3 px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-sm hover:bg-gray-300 dark:hover:bg-gray-600">
            {{ sessionIndex + 1 < sessionQuestions.length ? '下一题' : '查看小结' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 刷题小结 -->
    <div v-else class="text-center py-12">
      <div class="text-4xl mb-4">🎉</div>
      <h2 class="text-xl font-bold mb-2">刷题完成！</h2>
      <div class="grid grid-cols-3 gap-3 my-6">
        <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
          <div class="text-2xl font-bold text-blue-500">{{ sessionTotal }}</div>
          <div class="text-xs text-gray-400">总题数</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
          <div class="text-2xl font-bold text-green-500">{{ sessionCorrect }}</div>
          <div class="text-xs text-gray-400">正确</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
          <div class="text-2xl font-bold text-red-500">{{ sessionTotal - sessionCorrect }}</div>
          <div class="text-xs text-gray-400">错误</div>
        </div>
      </div>
      <div class="flex gap-3 justify-center">
        <button @click="start('review')" v-if="dueQuestions.length > 0"
          class="px-6 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium">继续复习</button>
        <button @click="started = false"
          class="px-6 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStorage } from '../composables/useStorage.js'
import { useSM2 } from '../composables/useSM2.js'

const { data } = useStorage()
const { createLog, update } = useSM2()

const started = ref(false)
const currentQuestion = ref(null)
const userAnswer = ref('')
const submitted = ref(false)
const isCorrect = ref(false)
const sessionQuestions = ref([])
const sessionIndex = ref(0)
const sessionCorrect = ref(0)
const sessionTotal = ref(0)

const now = Date.now()

const dueQuestions = computed(() => {
  const due = data.value.reviewLogs.filter(l => l.nextReviewAt > 0 && l.nextReviewAt <= now)
  return due.map(l => data.value.questions.find(q => q.id === l.questionId)).filter(Boolean)
})

const newQuestionCount = computed(() => {
  const reviewed = new Set(data.value.reviewLogs.map(l => l.questionId))
  return data.value.questions.filter(q => !reviewed.has(q.id)).length
})

const totalCount = computed(() => data.value.questions.length)

function start(mode) {
  let pool = []
  if (mode === 'review') pool = [...dueQuestions.value]
  else if (mode === 'new') {
    const reviewed = new Set(data.value.reviewLogs.map(l => l.questionId))
    pool = data.value.questions.filter(q => !reviewed.has(q.id))
  } else {
    pool = [...data.value.questions]
  }
  // 随机打乱
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]]
  }
  sessionQuestions.value = pool
  sessionIndex.value = 0
  sessionCorrect.value = 0
  sessionTotal.value = 0
  started.value = true
  submitted.value = false
  currentQuestion.value = pool[0]
}

function submitAnswer(answer) {
  if (submitted.value) return
  submitted.value = true
  userAnswer.value = ''

  const q = currentQuestion.value
  const correct = answer.trim() === q.answer.trim()
  isCorrect.value = correct

  // SM-2 更新
  let log = data.value.reviewLogs.find(l => l.questionId === q.id)
  if (!log) {
    log = createLog(q.id)
    data.value.reviewLogs.push(log)
  }
  update(log, correct)

  // 更新题目错题标记
  if (!correct) q.isWrong = true

  // 记录每日
  const today = new Date().toISOString().slice(0, 10)
  let record = data.value.dailyRecords.find(r => r.date === today)
  if (!record) {
    record = { date: today, reviewedCount: 0, correctCount: 0, duration: 0 }
    data.value.dailyRecords.push(record)
  }
  record.reviewedCount++
  if (correct) record.correctCount++

  sessionTotal.value++
  if (correct) sessionCorrect.value++
}

function nextQuestion() {
  sessionIndex.value++
  if (sessionIndex.value < sessionQuestions.value.length) {
    currentQuestion.value = sessionQuestions.value[sessionIndex.value]
    submitted.value = false
  } else {
    currentQuestion.value = null
  }
}
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement review page with SM-2 spaced repetition"
```

---

### Task 11: 统计页

**Files:**
- Modify: `src/pages/StatsPage.vue`

- [ ] **Step 1: 实现统计页**

```html
<template>
  <div>
    <h1 class="text-xl font-bold mb-6">学习统计</h1>

    <div class="grid grid-cols-2 gap-3 mb-6">
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
        <div class="text-2xl font-bold">{{ totalReviewed }}</div>
        <div class="text-xs text-gray-400">累计刷题</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
        <div class="text-2xl font-bold">{{ overallAccuracy }}%</div>
        <div class="text-xs text-gray-400">总正确率</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
        <div class="text-2xl font-bold">{{ masteredCount }}</div>
        <div class="text-xs text-gray-400">已掌握</div>
      </div>
      <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
        <div class="text-2xl font-bold">{{ totalQuestions }}</div>
        <div class="text-xs text-gray-400">总题目</div>
      </div>
    </div>

    <!-- 近期趋势 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 mb-6">
      <h3 class="font-medium mb-3 text-sm">近 14 天刷题趋势</h3>
      <div class="h-48 flex items-end gap-1">
        <div v-for="(d, i) in last14Days" :key="i" class="flex-1 flex flex-col items-center gap-1">
          <div class="w-full bg-blue-500 rounded-t" :style="{ height: maxCount ? (d.count / maxCount * 140) + 'px' : '0px' }"></div>
          <span class="text-xs text-gray-400">{{ d.label }}</span>
        </div>
      </div>
      <div v-if="!maxCount" class="text-center py-8 text-gray-400 text-sm">暂无数据，开始刷题吧</div>
    </div>

    <!-- 分类掌握度 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700">
      <h3 class="font-medium mb-3 text-sm">各分类掌握度</h3>
      <div v-if="categoryStats.length === 0" class="text-center py-4 text-gray-400 text-sm">暂无数据</div>
      <div v-else class="space-y-3">
        <div v-for="cat in categoryStats" :key="cat.name" class="flex items-center gap-2">
          <span class="text-xs w-20 truncate">{{ cat.name }}</span>
          <div class="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <div class="h-full bg-blue-500 rounded-full transition-all" :style="{ width: cat.mastery + '%' }"></div>
          </div>
          <span class="text-xs text-gray-400 w-10 text-right">{{ cat.mastery }}%</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStorage } from '../composables/useStorage.js'

const { data } = useStorage()

const totalQuestions = computed(() => data.value.questions.length)
const totalReviewed = computed(() =>
  data.value.dailyRecords.reduce((s, r) => s + r.reviewedCount, 0)
)
const totalCorrect = computed(() =>
  data.value.dailyRecords.reduce((s, r) => s + r.correctCount, 0)
)
const overallAccuracy = computed(() =>
  totalReviewed.value ? Math.round((totalCorrect.value / totalReviewed.value) * 100) : 0
)

// 掌握：连续正确 ≥ 3 且间隔 ≥ 7 天
const masteredCount = computed(() =>
  data.value.reviewLogs.filter(l => l.repetitionCount >= 3 && l.interval >= 7).length
)

// 近 14 天趋势
const last14Days = computed(() => {
  const days = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const s = d.toISOString().slice(0, 10)
    const record = data.value.dailyRecords.find(r => r.date === s)
    days.push({
      label: (d.getMonth() + 1) + '/' + d.getDate(),
      count: record?.reviewedCount || 0
    })
  }
  return days
})

const maxCount = computed(() => Math.max(...last14Days.value.map(d => d.count), 0))

// 分类掌握度
const categoryStats = computed(() => {
  const map = {}
  data.value.questions.forEach(q => {
    if (!map[q.category]) map[q.category] = { total: 0, correct: 0 }
    map[q.category].total++
  })
  data.value.reviewLogs.forEach(l => {
    const q = data.value.questions.find(t => t.id === l.questionId)
    if (q && map[q.category]) {
      map[q.category].correct += l.totalCorrect
    }
  })
  return Object.entries(map).map(([name, s]) => ({
    name,
    mastery: s.total ? Math.min(100, Math.round((s.correct / Math.max(s.total, s.correct)) * 100)) : 0
  }))
})
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: implement stats page with trends and category mastery"
```

---

### Task 12: 设置页

**Files:**
- Modify: `src/pages/SettingsPage.vue`

- [ ] **Step 1: 实现设置页**

```html
<template>
  <div>
    <h1 class="text-xl font-bold mb-6">设置</h1>

    <!-- 每日目标 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 mb-4">
      <label class="block font-medium text-sm mb-2">每日目标刷题数</label>
      <div class="flex items-center gap-2">
        <input type="number" v-model.number="data.settings.dailyGoal" min="5" max="200" step="5"
          class="w-20 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm" />
        <span class="text-sm text-gray-400">道/天</span>
      </div>
    </div>

    <!-- 浏览器提醒 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 mb-4">
      <div class="flex items-center justify-between">
        <div>
          <div class="font-medium text-sm">每日提醒</div>
          <div class="text-xs text-gray-400 mt-0.5">每天固定时间发送浏览器通知</div>
        </div>
        <button @click="toggleReminder"
          class="w-11 h-6 rounded-full transition-colors relative"
          :class="data.settings.reminderEnabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'">
          <span class="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform"
            :class="data.settings.reminderEnabled ? 'translate-x-5' : ''" />
        </button>
      </div>
      <div v-if="data.settings.reminderEnabled" class="mt-3">
        <input type="time" v-model="data.settings.reminderTime"
          class="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm" />
        <p class="text-xs text-gray-400 mt-1">需要允许浏览器通知权限</p>
      </div>
    </div>

    <!-- 分类管理 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 mb-4">
      <h3 class="font-medium text-sm mb-3">分类管理</h3>
      <div class="flex gap-2 flex-wrap mb-3">
        <span v-for="(cat, i) in data.settings.categories" :key="i"
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-xs">
          {{ cat }}
          <button @click="removeCategory(i)" class="text-gray-400 hover:text-red-500 ml-0.5">✕</button>
        </span>
      </div>
      <div class="flex gap-2">
        <input v-model="newCatName" type="text" placeholder="新分类名"
          class="flex-1 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
          @keydown.enter="addCategory" />
        <button @click="addCategory" class="px-4 py-1.5 rounded-lg bg-blue-500 text-white text-sm hover:bg-blue-600">添加</button>
      </div>
    </div>

    <!-- 导入导出 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border dark:border-gray-700 mb-4">
      <h3 class="font-medium text-sm mb-3">数据备份</h3>
      <div class="flex gap-2">
        <button @click="exportData"
          class="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700">
          📤 导出 JSON
        </button>
        <label
          class="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-center cursor-pointer">
          📥 导入 JSON
          <input type="file" accept=".json" @change="importData" class="hidden" />
        </label>
      </div>
    </div>

    <!-- 重置 -->
    <div class="bg-white dark:bg-gray-800 rounded-xl p-4 border border-red-200 dark:border-red-900 mb-4">
      <div class="flex items-center justify-between">
        <div>
          <div class="font-medium text-sm text-red-600">重置所有数据</div>
          <div class="text-xs text-gray-400 mt-0.5">删除所有题目和记录，不可恢复</div>
        </div>
        <button @click="resetAll"
          class="px-4 py-1.5 rounded-lg border border-red-300 text-red-600 text-sm hover:bg-red-50 dark:hover:bg-red-900/30">
          重置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useStorage } from '../composables/useStorage.js'
import { useConfirm } from '../composables/useConfirm.js'
import { useToast } from '../composables/useToast.js'

const { data } = useStorage()
const confirm = useConfirm()
const toast = useToast()
const newCatName = ref('')

function addCategory() {
  const name = newCatName.value.trim()
  if (name && !data.value.settings.categories.includes(name)) {
    data.value.settings.categories.push(name)
    newCatName.value = ''
  }
}

function removeCategory(i) {
  data.value.settings.categories.splice(i, 1)
}

function toggleReminder() {
  if (!data.value.settings.reminderEnabled) {
    Notification.requestPermission().then(p => {
      if (p === 'granted') {
        data.value.settings.reminderEnabled = true
        toast.show('已开启提醒')
      } else {
        toast.show('需要允许通知权限')
      }
    })
  } else {
    data.value.settings.reminderEnabled = false
  }
}

function exportData() {
  const blob = new Blob([JSON.stringify(data.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `interview-quiz-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  toast.show('导出成功')
}

function importData(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = async () => {
    try {
      const json = JSON.parse(reader.result)
      const ok = await confirm.show('导入将覆盖当前所有数据，确定继续？')
      if (!ok) return
      data.value = json
      toast.show('导入成功')
    } catch {
      toast.show('文件格式错误')
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

async function resetAll() {
  const ok = await confirm.show('确定删除所有数据？此操作不可恢复！')
  if (!ok) return
  localStorage.removeItem('interview-quiz')
  location.reload()
}
</script>
```

- [ ] **Step 2: 实现浏览器通知**

更新 `src/components/AppNotification.vue`:

```html
<template>
  <div></div>
</template>

<script setup>
import { watch, onMounted } from 'vue'
import { useStorage } from '../composables/useStorage.js'

const { data } = useStorage()

function scheduleReminder() {
  const s = data.value.settings
  if (!s.reminderEnabled || !s.reminderTime) return

  const [h, m] = s.reminderTime.split(':').map(Number)
  const now = new Date()
  const target = new Date(now)
  target.setHours(h, m, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)

  const ms = target - now
  setTimeout(() => {
    if (Notification.permission === 'granted') {
      const due = data.value.reviewLogs.filter(l => l.nextReviewAt > 0 && l.nextReviewAt <= Date.now())
      new Notification('🧠 面试题背诵', {
        body: due.length > 0 ? `你有 ${due.length} 道题目需要复习` : '今天还没有刷题，继续加油！',
        icon: '/favicon.ico'
      })
    }
    scheduleReminder() // 安排下一天
  }, ms)
}

onMounted(() => {
  if (data.value.settings.reminderEnabled) scheduleReminder()
})

watch(() => data.value.settings.reminderEnabled, (val) => {
  if (val) scheduleReminder()
})
</script>
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: implement settings page with backup, categories, and reminders"
```

---

### Task 13: 预置数据初始化 + 首次加载逻辑

**Files:**
- Modify: `src/composables/useStorage.js`

- [ ] **Step 1: 更新 useStorage 初始化逻辑**

在 `useStorage.js` 中添加首次加载时导入预置题库的逻辑：

```js
import { ref, watch } from 'vue'
import { presetQuestions } from '../data/presetQuestions.js'

const STORAGE_KEY = 'interview-quiz'

function loadAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function saveAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getDefaultData() {
  return {
    questions: [],
    reviewLogs: [],
    dailyRecords: [],
    settings: {
      dailyGoal: 20,
      reminderEnabled: false,
      reminderTime: '09:00',
      categories: ['Java', 'Spring', 'SpringCloud', 'Vue', 'React', 'JavaScript', 'Python', 'AI', '网络与OS', '数据结构']
    }
  }
}

const existing = loadAll()
const data = ref(existing || getDefaultData())

// 首次使用：导入预置题库
if (!existing) {
  const now = Date.now()
  presetQuestions.forEach(q => {
    q.createdAt = now
    data.value.questions.push({ ...q })
  })
}

watch(data, (val) => saveAll(val), { deep: true })

export function useStorage() {
  return { data }
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: auto-import preset questions on first launch"
```

---

### Task 14: 最终验证 + 构建

- [ ] **Step 1: 启动 dev server 完整测试**

```bash
npm run dev
```

验证清单：
- [ ] 首页：统计数字正确、进度环正常、快捷入口可跳转
- [ ] 题库：三栏切换正常、搜索筛选正常、编辑/收藏/删除正常
- [ ] 刷题：三种模式可选、答题反馈正确、SM-2 记录生成
- [ ] 统计：趋势图数据正确、分类掌握度正确
- [ ] 添加：三种题型切换正常、新增/编辑保存正常
- [ ] 设置：分类增删、导出 JSON、导入 JSON、重置
- [ ] 主题：浅色/暗色切换正常，刷新后保留
- [ ] 数据持久化：刷新页面数据不丢失

- [ ] **Step 2: 生产构建**

```bash
npm run build
```

Expected: `dist/` 目录生成，无报错。

- [ ] **Step 3: 本地预览构建结果**

```bash
npm run preview
```

Expected: 与 dev server 功能一致。

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: final verification and build"
```

---

### Task 15: 部署到 GitHub Pages

- [ ] **Step 1: 创建 GitHub 仓库**

在 GitHub 上创建新仓库 `interview-quiz`（名称可自定义）。

- [ ] **Step 2: 初始化 git 并推送**

```bash
cd "F:/面试工具"
git init
git add -A
git commit -m "feat: complete interview quiz app"
git branch -M main
git remote add origin https://github.com/<你的用户名>/interview-quiz.git
git push -u origin main
```

- [ ] **Step 3: 配置 GitHub Pages**

在仓库 Settings → Pages → Source 选择 "GitHub Actions" 或直接选 `main` 分支 `/ (root)` 目录。

如果使用 GitHub Actions，需创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/configure-pages@v4
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
      - uses: actions/deploy-pages@v4
        id: deployment
```

如果直接部署（手动）：

```bash
npm run build
# 将 dist 目录内容推送到 gh-pages 分支
npx gh-pages -d dist
```

- [ ] **Step 4: 验证部署**

访问 `https://<你的用户名>.github.io/interview-quiz/` 确认网站正常运行。

---

## 附录：composables 接口速查

| composable | 导出 | 用途 |
|------------|------|------|
| `useStorage` | `{ data }` | 全局响应式数据，自动持久化 |
| `useSM2` | `{ createLog, update }` | SM-2 算法 |
| `useTheme` | `{ isDark, toggleTheme }` | 暗色模式 |
| `useToast` | `{ msg, show }` | 全局 toast 提示 |
| `useConfirm` | `{ visible, message, confirmText, show, onConfirm, onCancel }` | 全局确认弹窗 |
