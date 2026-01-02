<template>
  <div class="flex flex-col md:flex-row min-h-[calc(100vh-5rem)] relative">

    <div class="md:hidden p-4 bg-white border-b flex justify-between items-center sticky top-16 z-30">
      <span class="font-bold text-gray-700" v-if="leconActuelle">{{ leconActuelle.title }}</span>
      <button @click="isSidebarOpen = !isSidebarOpen"
        class="text-blue-600 font-medium px-3 py-1 border border-blue-200 rounded hover:bg-blue-50">
        {{ isSidebarOpen ? 'Fermer le menu' : '≡ Sommaire' }}
      </button>
    </div>

    <aside
      class="bg-white border-r border-gray-200 shadow-sm overflow-y-auto md:w-1/4 md:sticky md:top-20 md:h-[calc(100vh-5rem)]"
      :class="isSidebarOpen ? 'fixed inset-0 top-16 z-40 w-full block' : 'hidden md:block'">
      <div class="p-4 bg-blue-50 border-b border-blue-100 flex justify-between items-center">
        <h2 class="font-bold text-blue-800 uppercase tracking-wide text-sm">Sommaire</h2>
        <button @click="isSidebarOpen = false" class="md:hidden text-blue-800">✕</button>
      </div>

      <div class="flex flex-col pb-20 md:pb-0">
        <div v-for="(chapitre, index) in chapitres" :key="index" class="border-b border-gray-100">
          <button @click="toggleChapitre(index)"
            class="w-full flex justify-between items-center p-4 hover:bg-gray-50 transition-colors text-left focus:outline-none">
            <span class="font-semibold text-gray-700">{{ chapitre.titre }}</span>
            <svg class="w-5 h-5 text-gray-400 transform transition-transform duration-200"
              :class="{ 'rotate-180': chapitre.isOpen }" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div v-show="chapitre.isOpen" class="bg-gray-50 px-4 py-2 space-y-1">
            <div v-for="lecon in chapitre.lecons" :key="lecon.id"
              class="pl-4 py-2 text-sm text-gray-600 hover:text-blue-600 cursor-pointer border-l-2 transition-colors"
              :class="leconActuelle && leconActuelle.id === lecon.id ? 'border-blue-500 font-medium text-blue-700' : 'border-transparent'"
              @click="selectionnerLecon(lecon)">
              {{ lecon.title }}
            </div>
          </div>
        </div>
      </div>
    </aside>

    <main class="w-full md:w-3/4 p-6 md:p-10 bg-white overflow-y-auto">
      <div v-if="leconActuelle" class="max-w-3xl mx-auto animate-fade-in">

        <div class="mb-8 pb-4 border-b border-gray-100">
          <span class="text-sm font-bold text-blue-500 uppercase tracking-wider">{{ leconActuelle.category }}</span>
          <h1 class="text-3xl font-bold text-gray-800 mt-2">{{ leconActuelle.title }}</h1>
        </div>

        <div class="prose prose-blue max-w-none text-gray-600" v-html="leconActuelle.content"></div>

        <div class="mt-12 flex justify-between pt-6 border-t border-gray-100">
          <button @click="naviguer(-1)" :disabled="!peutReculer"
            class="flex items-center text-gray-500 hover:text-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <span class="mr-2">←</span> Précédent
          </button>

          <button @click="naviguer(1)" :disabled="!peutAvancer"
            class="flex items-center font-medium text-blue-600 hover:text-blue-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            Suivant <span class="ml-2">→</span>
          </button>
        </div>

      </div>
    </main>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { courseData } from '../data/cours.js'

const chapitres = ref([])
const leconActuelle = ref(null)
const isSidebarOpen = ref(false) // État pour le menu mobile

const organiserDonnees = () => {
  const groupes = {}
  courseData.forEach(lecon => {
    if (!groupes[lecon.category]) {
      groupes[lecon.category] = { titre: lecon.category, isOpen: false, lecons: [] }
    }
    groupes[lecon.category].lecons.push(lecon)
  })
  chapitres.value = Object.values(groupes)
  if (chapitres.value.length > 0) chapitres.value[0].isOpen = true
}

const toggleChapitre = (index) => {
  // Si on ouvre un chapitre, on ferme les autres (Optionnel, mais plus propre)
  if (!chapitres.value[index].isOpen) {
    chapitres.value.forEach((c, i) => {
      if (i !== index) c.isOpen = false
    })
  }
  chapitres.value[index].isOpen = !chapitres.value[index].isOpen
}

const selectionnerLecon = (lecon) => {
  leconActuelle.value = lecon
  isSidebarOpen.value = false // Ferme le menu sur mobile après sélection
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// --- LOGIQUE DE NAVIGATION (Mise à jour) ---

const getIndicesActuels = () => {
  if (!leconActuelle.value) return { c: -1, l: -1 }
  for (let c = 0; c < chapitres.value.length; c++) {
    const l = chapitres.value[c].lecons.findIndex(item => item.id === leconActuelle.value.id)
    if (l !== -1) return { c, l }
  }
  return { c: -1, l: -1 }
}

const peutReculer = computed(() => {
  const { c, l } = getIndicesActuels()
  return c > 0 || l > 0
})

const peutAvancer = computed(() => {
  const { c, l } = getIndicesActuels()
  if (c === -1) return false
  const dernierChapitre = c === chapitres.value.length - 1
  const derniereLecon = l === chapitres.value[c].lecons.length - 1
  return !(dernierChapitre && derniereLecon)
})

const naviguer = (direction) => {
  const { c, l } = getIndicesActuels()
  if (c === -1) return

  let nouveauC = c
  let nouveauL = l + direction

  // Reculer vers chapitre précédent
  if (nouveauL < 0) {
    nouveauC--
    if (nouveauC >= 0) {
      nouveauL = chapitres.value[nouveauC].lecons.length - 1
      // Gestion Accordéon Exclusif
      chapitres.value[c].isOpen = false
      chapitres.value[nouveauC].isOpen = true
    }
  }
  // Avancer vers chapitre suivant
  else if (nouveauL >= chapitres.value[c].lecons.length) {
    nouveauC++
    if (nouveauC < chapitres.value.length) {
      nouveauL = 0
      // Gestion Accordéon Exclusif
      chapitres.value[c].isOpen = false
      chapitres.value[nouveauC].isOpen = true
    }
  }

  if (nouveauC >= 0 && nouveauC < chapitres.value.length) {
    selectionnerLecon(chapitres.value[nouveauC].lecons[nouveauL])
  }
}

onMounted(() => {
  organiserDonnees()
  if (chapitres.value.length > 0 && chapitres.value[0].lecons.length > 0) {
    selectionnerLecon(chapitres.value[0].lecons[0])
  }
})
</script>

<style>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Styles Prose (identique avant) */
.prose h3 {
  color: #1e40af;
  font-weight: 700;
  margin-top: 1.5em;
  margin-bottom: 0.5em;
}

.prose ul {
  list-style-type: disc;
  padding-left: 1.5em;
  margin-top: 1em;
  margin-bottom: 1em;
}

.prose pre {
  background-color: #1f2937;
  color: #e5e7eb;
  padding: 1em;
  border-radius: 0.5rem;
  overflow-x: auto;
  margin-top: 1em;
  margin-bottom: 1em;
}

.prose code {
  color: #ef4444;
  background-color: #f3f4f6;
  padding: 0.2em 0.4em;
  border-radius: 0.25rem;
  font-family: monospace;
}

.prose pre code {
  color: inherit;
  background-color: transparent;
  padding: 0;
}
</style>