<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
    <AppHeader />
    <main class="max-w-3xl mx-auto px-4 py-6">
      <router-view />
    </main>
    <AppNotification />
    <Toast />
  </div>
</template>

<script setup>
import AppHeader from './components/AppHeader.vue'
import AppNotification from './components/AppNotification.vue'
import Toast from './components/Toast.vue'
</script>
