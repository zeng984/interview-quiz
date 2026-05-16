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
