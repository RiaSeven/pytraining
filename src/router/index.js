import { createRouter, createWebHistory } from 'vue-router'
// On importe les composants de nos pages
import HomeView from '../views/HomeView.vue'
import CoursView from '../views/CoursView.vue'
import ExercicesView from '../views/ExercicesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/cours',
      name: 'cours',
      component: CoursView
    },
    {
      path: '/exercices',
      name: 'exercices',
      component: ExercicesView
    }
  ]
})

export default router