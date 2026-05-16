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
