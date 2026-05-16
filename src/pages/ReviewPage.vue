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
