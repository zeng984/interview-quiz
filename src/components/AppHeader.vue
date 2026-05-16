<template>
  <nav class="h-14 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center px-4 sticky top-0 z-10">
    <router-link to="/" class="font-bold text-lg mr-6 shrink-0">面试题</router-link>
    <div class="flex gap-1 text-sm overflow-x-auto">
      <router-link v-for="item in navItems" :key="item.to" :to="item.to"
        class="px-3 py-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 whitespace-nowrap transition-colors"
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

const { isDark, toggleTheme } = useTheme()

const navItems = [
  { to: '/', label: '首页' },
  { to: '/questions', label: '题库' },
  { to: '/review', label: '刷题' },
  { to: '/stats', label: '统计' },
  { to: '/add', label: '添加' },
  { to: '/settings', label: '设置' }
]
</script>
