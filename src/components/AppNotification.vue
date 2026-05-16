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
