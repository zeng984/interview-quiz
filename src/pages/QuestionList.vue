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
