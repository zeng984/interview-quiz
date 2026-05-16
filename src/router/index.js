import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('../pages/HomePage.vue') },
  { path: '/questions', name: 'questions', component: () => import('../pages/QuestionList.vue') },
  { path: '/review', name: 'review', component: () => import('../pages/ReviewPage.vue') },
  { path: '/stats', name: 'stats', component: () => import('../pages/StatsPage.vue') },
  { path: '/add', name: 'add', component: () => import('../pages/QuestionForm.vue') },
  { path: '/add/:id', name: 'edit', component: () => import('../pages/QuestionForm.vue') },
  { path: '/settings', name: 'settings', component: () => import('../pages/SettingsPage.vue') }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
