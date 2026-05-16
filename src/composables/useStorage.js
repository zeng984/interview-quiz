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
