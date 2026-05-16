<template>
  <div>
    <h1 class="text-xl font-bold mb-6">今日学习</h1>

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

const circumference = 2 * Math.PI * 42
const progressOffset = computed(() =>
  circumference * (1 - progressPercent.value / 100)
)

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
