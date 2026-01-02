<template>
  <nav class="fixed top-0 left-0 w-full bg-slate-800 bg-opacity-95 backdrop-blur-sm text-white shadow-md z-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">

        <div class="flex-shrink-0 flex items-center">
          <span class="font-bold text-xl text-yellow-400">PythonLycée</span>
        </div>

        <div class="hidden md:block">
          <div class="ml-10 flex items-baseline space-x-4">
            <RouterLink to="/" class="hover:bg-slate-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
              Accueil</RouterLink>
            <RouterLink to="/cours"
              class="hover:bg-slate-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">Cours</RouterLink>
            <RouterLink to="/exercices"
              class="hover:bg-slate-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">Exercices
            </RouterLink>
          </div>
        </div>

        <div class="-mr-2 flex md:hidden">
          <button @click="toggleMenu" type="button"
            class="bg-slate-900 inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-white">
            <span class="sr-only">Ouvrir le menu</span>

            <svg v-if="!isOpen" class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>

            <svg v-else class="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <div v-show="isOpen" class="md:hidden bg-slate-800 border-t border-slate-700">
      <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
        <RouterLink @click="toggleMenu" to="/"
          class="block hover:bg-slate-700 px-3 py-2 rounded-md text-base font-medium">Accueil</RouterLink>
        <RouterLink @click="toggleMenu" to="/cours"
          class="block hover:bg-slate-700 px-3 py-2 rounded-md text-base font-medium">Cours</RouterLink>
        <RouterLink @click="toggleMenu" to="/exercices"
          class="block hover:bg-slate-700 px-3 py-2 rounded-md text-base font-medium">Exercices</RouterLink>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

// Variable réactive pour savoir si le menu est ouvert ou fermé
const isOpen = ref(false)

// Fonction pour inverser l'état (ouvert <-> fermé)
const toggleMenu = () => {
  isOpen.value = !isOpen.value
}
</script>