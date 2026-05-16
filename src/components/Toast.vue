<template>
  <Transition name="fade">
    <div v-if="msg" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-sm shadow-lg">
      {{ msg }}
    </div>
  </Transition>
</template>

<script setup>
import { useToast } from '../composables/useToast.js'
const { msg } = useToast()
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
