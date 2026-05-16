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
