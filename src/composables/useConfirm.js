import { ref } from 'vue'

const visible = ref(false)
const message = ref('')
const confirmText = ref('确认删除')
let resolvePromise = null

export function useConfirm() {
  function show(msg, opts = {}) {
    message.value = msg
    confirmText.value = opts.confirmText || '确认删除'
    visible.value = true
    return new Promise((resolve) => { resolvePromise = resolve })
  }

  function onConfirm() {
    visible.value = false
    resolvePromise?.(true)
  }

  function onCancel() {
    visible.value = false
    resolvePromise?.(false)
  }

  return { visible, message, confirmText, show, onConfirm, onCancel }
}
