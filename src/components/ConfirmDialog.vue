<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="fixed inset-0 z-40 flex items-center justify-center bg-black/40" @click.self="onCancel">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-sm w-full mx-4">
          <p class="mb-4 text-sm">{{ message }}</p>
          <div class="flex justify-end gap-2">
            <button @click="onCancel" class="px-3 py-1.5 text-sm rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700">取消</button>
            <button @click="onConfirm" class="px-3 py-1.5 text-sm rounded-md bg-red-500 text-white hover:bg-red-600">{{ confirmText }}</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { useConfirm } from '../composables/useConfirm.js'
const { visible, message, confirmText, onConfirm, onCancel } = useConfirm()
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
