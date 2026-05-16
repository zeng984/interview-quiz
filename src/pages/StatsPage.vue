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
