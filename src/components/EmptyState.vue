<template>
  <div class="flex flex-col items-center justify-center py-16 text-gray-400 dark:text-gray-500">
    <span class="text-4xl mb-3">{{ icon }}</span>
    <p class="text-sm mb-4">{{ message }}</p>
    <button v-if="actionLabel" @click="$emit('action')"
      class="px-4 py-2 text-sm rounded-lg bg-blue-500 text-white hover:bg-blue-600">
      {{ actionLabel }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: '📭' },
  message: { type: String, default: '暂无数据' },
  actionLabel: { type: String, default: '' }
})
defineEmits(['action'])
</script>
